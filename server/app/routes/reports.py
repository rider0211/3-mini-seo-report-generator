# app/routes/reports.py
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import Optional, Dict, Any
from datetime import datetime
from anyio import to_thread
import json

from ..db import get_db
from .. import models, schemas
from ..seo_fetch import fetch_and_analyze
from ..ai_client import get_seo_feedback

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.post("/", response_model=schemas.ReportOut, status_code=201)
async def create_report(
    payload: schemas.ReportCreate, db: AsyncSession = Depends(get_db)
):
    url = str(payload.url)

    # 1) Fetch & parse (Playwright -> HTTPX fallback inside helper)
    status, load_ms, parsed, checks = await fetch_and_analyze(url)

    # 2) Normalize fields to DB schema
    title = parsed.get("title")
    meta_description = parsed.get("meta_description")
    meta_robots = parsed.get("robots")
    canonical = parsed.get("canonical")

    h1_list = parsed.get("h1") or []
    h1 = ", ".join(h1_list) if isinstance(h1_list, list) else (h1_list or None)

    og_title = (parsed.get("og_tags") or {}).get("og:title")
    og_description = (parsed.get("og_tags") or {}).get("og:description")

    title_len = len(title) if title else 0
    desc_len = len(meta_description) if meta_description else 0

    # 3) Build compact JSON for AI
    ai_payload = {
        "url": url,
        "status": status,
        "load_time_ms": load_ms,
        "title": title,
        "meta_description": meta_description,
        "meta_robots": meta_robots,
        "canonical": canonical,
        "h1": h1_list,
        "h2": parsed.get("h2"),
        "og_tags": parsed.get("og_tags"),
        "twitter_tags": parsed.get("twitter_tags"),
        "checks": checks,
    }
    page_json = json.dumps(ai_payload, ensure_ascii=False)

    # 4) AI feedback (run sync OpenAI call in worker thread)
    try:
        ai_feedback: str = await to_thread.run_sync(get_seo_feedback, page_json)
    except Exception as e:
        ai_feedback = f"AI suggestion error: {e.__class__.__name__}: {e}"

    # 5) Persist
    rpt = models.Report(
        url=url,
        status_code=status,
        load_time_ms=load_ms,
        title=title,
        meta_title=title,  # keep same unless you compute differently
        meta_description=meta_description,
        meta_robots=meta_robots,
        canonical=canonical,
        h1=h1,
        og_title=og_title,
        og_description=og_description,
        title_length=title_len,
        description_length=desc_len,
        checks=checks,
        ai_feedback=ai_feedback,
    )
    db.add(rpt)
    await db.commit()
    await db.refresh(rpt)
    return rpt


@router.get("/", response_model=list[schemas.ReportOut])
async def list_reports(
    url: Optional[str] = None,
    limit: int = Query(25, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(models.Report)
    if url:
        stmt = stmt.where(models.Report.url == url)
    stmt = stmt.order_by(desc(models.Report.created_at)).limit(limit)
    rows = (await db.execute(stmt)).scalars().all()
    return rows


@router.get("/compare", response_model=schemas.CompareResponse)
async def compare_reports(
    a: int = Query(...), b: int = Query(...), db: AsyncSession = Depends(get_db)
):
    ra = await db.get(models.Report, a)
    rb = await db.get(models.Report, b)
    if not ra or not rb:
        raise HTTPException(404, "Report(s) not found")
    keys = [
        "url",
        "title",
        "meta_title",
        "meta_description",
        "meta_robots",
        "canonical",
        "h1",
        "og_title",
        "og_description",
        "status_code",
        "load_time_ms",
        "title_length",
        "description_length",
        "checks",
    ]
    da = {k: getattr(ra, k) for k in keys}
    dbb = {k: getattr(rb, k) for k in keys}
    diff = {k: {"a": da[k], "b": dbb[k], "same": da[k] == dbb[k]} for k in keys}
    return schemas.CompareResponse(a=ra, b=rb, diff=diff)


@router.get("/{report_id}", response_model=schemas.ReportOut)
async def get_report(report_id: int, db: AsyncSession = Depends(get_db)):
    r = await db.get(models.Report, report_id)
    if not r:
        raise HTTPException(404, "Report not found")
    return r


@router.get("/{report_id}/export.md")
async def export_markdown(report_id: int, db: AsyncSession = Depends(get_db)):
    rpt = await db.get(models.Report, report_id)
    if not rpt:
        raise HTTPException(404, "Report not found")
    md = f"""# SEO Report\n\n**URL:** {rpt.url}\n\n**Fetched:** {rpt.created_at} | **Status:** {rpt.status_code} | **Load:** {rpt.load_time_ms} ms\n\n## Metadata\n- **Title:** {rpt.title}\n- **Meta Description:** {rpt.meta_description}\n- **Canonical:** {rpt.canonical}\n- **Robots:** {rpt.meta_robots}\n- **H1:** {', '.join(rpt.h1 or [])}\n-\n\n## Checks\n```json\n{json.dumps(rpt.checks or {}, indent=2, ensure_ascii=False)}\n```\n\n## AI Suggestions\n{rpt.ai_feedback or 'N/A'}\n"""
    return {"filename": f"report-{report_id}.md", "markdown": md}
