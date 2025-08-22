import asyncio, time
from bs4 import BeautifulSoup
import httpx
from playwright.async_api import async_playwright


async def fetch_with_playwright(url: str):
    t0 = time.perf_counter()
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        resp = await page.goto(url, wait_until="domcontentloaded", timeout=30000)
        html = await page.content()
        status = resp.status if resp else None
        await browser.close()
    return status, html, int((time.perf_counter() - t0) * 1000)


async def fetch_with_httpx(url: str):
    t0 = time.perf_counter()
    async with httpx.AsyncClient(follow_redirects=True, timeout=30) as client:
        r = await client.get(url, headers={"User-Agent": "MiniSEO/1.0"})
        return r.status_code, r.text, int((time.perf_counter() - t0) * 1000)


def parse_html(html: str):
    soup = BeautifulSoup(html, "html.parser")
    title = soup.title.string.strip() if soup.title and soup.title.string else None

    def meta(name):
        tag = soup.find("meta", attrs={"name": name})
        return tag.get("content") if tag else None

    def prop(property_name):
        tag = soup.find("meta", attrs={"property": property_name})
        return tag.get("content") if tag else None

    meta_description = meta("description")
    robots = meta("robots")
    canonical_tag = soup.find("link", rel=lambda v: v and "canonical" in v)
    canonical = canonical_tag.get("href") if canonical_tag else None

    h1 = [h.get_text(strip=True) for h in soup.find_all("h1")]
    h2 = [h.get_text(strip=True) for h in soup.find_all("h2")]

    og = {
        k: prop(k)
        for k in ["og:title", "og:description", "og:url", "og:type", "og:image"]
        if prop(k)
    }
    tw = {
        k: meta(k)
        for k in [
            "twitter:title",
            "twitter:description",
            "twitter:card",
            "twitter:image",
        ]
        if meta(k)
    }

    return {
        "title": title,
        "meta_description": meta_description,
        "robots": robots,
        "canonical": canonical,
        "h1": h1,
        "h2": h2,
        "og_tags": og,
        "twitter_tags": tw,
    }


def run_checks(doc: dict):
    title = doc.get("title")
    desc = doc.get("meta_description")
    robots = doc.get("robots")
    canonical = doc.get("canonical")

    checks = {
        "title_present": bool(title),
        "title_length": len(title) if title else 0,
        "title_length_ok": 30 <= (len(title) if title else 0) <= 65,
        "meta_description_present": bool(desc),
        "meta_description_length": len(desc) if desc else 0,
        "meta_description_length_ok": 70 <= (len(desc) if desc else 0) <= 160,
        "robots_present": robots is not None,
        "canonical_present": canonical is not None,
        "has_h1": bool(doc.get("h1")),
    }
    return checks


async def fetch_and_analyze(url: str):
    try:
        status, html, ms = await fetch_with_playwright(url)
        if not html:
            raise RuntimeError("Empty HTML from Playwright")
    except Exception:
        status, html, ms = await fetch_with_httpx(url)

    parsed = parse_html(html)
    checks = run_checks(parsed)
    return status, ms, parsed, checks
