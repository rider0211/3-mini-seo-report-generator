from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, HttpUrl, ConfigDict


class ReportCreate(BaseModel):
    url: HttpUrl


class ReportOut(BaseModel):
    # allow constructing from SQLAlchemy objects
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: str
    created_at: datetime

    title: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_robots: Optional[str] = None
    canonical: Optional[str] = None
    h1: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    status_code: Optional[int] = None
    load_time_ms: Optional[int] = None
    title_length: Optional[int] = None
    description_length: Optional[int] = None
    checks: Optional[Dict[str, Any]] = None
    ai_feedback: Optional[str] = None


class DiffEntry(BaseModel):
    a: Any
    b: Any
    same: bool


class CompareResponse(BaseModel):
    a: ReportOut
    b: ReportOut
    diff: Dict[str, DiffEntry]
