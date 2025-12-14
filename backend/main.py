from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import time
from collections import defaultdict

from database import get_db, URL
from schemas import URLCreate, URLResponse, AnalyticsResponse
from utils import generate_short_code, is_valid_url, calculate_expiry, is_expired

app = FastAPI(title="URL Shortener API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting storage
rate_limit_storage = defaultdict(list)
RATE_LIMIT = 10  # requests per minute

def check_rate_limit(request: Request):
    """Simple rate limiting by IP"""
    client_ip = request.client.host
    now = time.time()
    
    # Clean old requests
    rate_limit_storage[client_ip] = [
        req_time for req_time in rate_limit_storage[client_ip] 
        if now - req_time < 60
    ]
    
    if len(rate_limit_storage[client_ip]) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    
    rate_limit_storage[client_ip].append(now)

@app.post("/api/shorten", response_model=URLResponse)
async def shorten_url(url_data: URLCreate, request: Request, db: Session = Depends(get_db)):
    """Create shortened URL"""
    check_rate_limit(request)
    
    if not is_valid_url(str(url_data.original_url)):
        raise HTTPException(status_code=400, detail="Invalid URL")
    
    # Generate or use custom short code
    short_code = url_data.custom_alias or generate_short_code()
    
    # Check if short code exists
    existing = db.query(URL).filter(URL.short_code == short_code).first()
    if existing:
        if url_data.custom_alias:
            raise HTTPException(status_code=400, detail="Custom alias already exists")
        short_code = generate_short_code(8)  # Longer code for collision
    
    # Calculate expiry
    expires_at = calculate_expiry(url_data.expires_hours) if url_data.expires_hours else None
    
    # Create URL record
    db_url = URL(
        original_url=str(url_data.original_url),
        short_code=short_code,
        expires_at=expires_at
    )
    
    db.add(db_url)
    db.commit()
    db.refresh(db_url)
    
    return URLResponse(
        short_code=short_code,
        original_url=str(url_data.original_url),
        short_url=f"http://localhost:8000/r/{short_code}",
        clicks=0,
        created_at=db_url.created_at,
        expires_at=expires_at
    )

@app.get("/r/{short_code}")
async def redirect_url(short_code: str, db: Session = Depends(get_db)):
    """Redirect to original URL"""
    url_record = db.query(URL).filter(URL.short_code == short_code, URL.is_active == True).first()
    
    if not url_record:
        raise HTTPException(status_code=404, detail="URL not found")
    
    if url_record.expires_at and is_expired(url_record.expires_at):
        raise HTTPException(status_code=410, detail="URL has expired")
    
    # Increment click count
    url_record.clicks += 1
    db.commit()
    
    return RedirectResponse(url=url_record.original_url, status_code=302)

@app.get("/api/analytics/{short_code}", response_model=AnalyticsResponse)
async def get_analytics(short_code: str, db: Session = Depends(get_db)):
    """Get URL analytics"""
    url_record = db.query(URL).filter(URL.short_code == short_code).first()
    
    if not url_record:
        raise HTTPException(status_code=404, detail="URL not found")
    
    return AnalyticsResponse(
        short_code=url_record.short_code,
        original_url=url_record.original_url,
        clicks=url_record.clicks,
        created_at=url_record.created_at,
        expires_at=url_record.expires_at,
        is_active=url_record.is_active and not (url_record.expires_at and is_expired(url_record.expires_at))
    )

@app.delete("/api/expire/{short_code}")
async def expire_url(short_code: str, db: Session = Depends(get_db)):
    """Manually expire URL"""
    url_record = db.query(URL).filter(URL.short_code == short_code).first()
    
    if not url_record:
        raise HTTPException(status_code=404, detail="URL not found")
    
    url_record.is_active = False
    db.commit()
    
    return {"message": "URL expired successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)