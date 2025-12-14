from pydantic import BaseModel, HttpUrl
from datetime import datetime
from typing import Optional

class URLCreate(BaseModel):
    original_url: HttpUrl
    custom_alias: Optional[str] = None
    expires_hours: Optional[int] = None

class URLResponse(BaseModel):
    short_code: str
    original_url: str
    short_url: str
    clicks: int
    created_at: datetime
    expires_at: Optional[datetime]

class AnalyticsResponse(BaseModel):
    short_code: str
    original_url: str
    clicks: int
    created_at: datetime
    expires_at: Optional[datetime]
    is_active: bool