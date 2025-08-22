from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, func

from .db import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, index=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # extracted
    title = Column(Text)
    meta_title = Column(Text)
    meta_description = Column(Text)
    meta_robots = Column(String)
    canonical = Column(Text)
    h1 = Column(Text)
    og_title = Column(Text)
    og_description = Column(Text)

    # optional scrape diagnostics
    status_code = Column(Integer)
    load_time_ms = Column(Integer)

    # computed
    title_length = Column(Integer)
    description_length = Column(Integer)
    checks = Column(JSON)  # dict or list of issues
    ai_feedback = Column(Text)  # markdown/text
