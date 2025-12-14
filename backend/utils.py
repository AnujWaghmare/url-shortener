import string
import random
from datetime import datetime, timedelta
from urllib.parse import urlparse

BASE62_CHARS = string.ascii_letters + string.digits

def generate_short_code(length=6):
    """Generate Base62 short code"""
    return ''.join(random.choices(BASE62_CHARS, k=length))

def is_valid_url(url: str) -> bool:
    """Validate URL format and security"""
    try:
        parsed = urlparse(str(url))
        return all([parsed.scheme in ['http', 'https'], parsed.netloc])
    except:
        return False

def calculate_expiry(hours: int) -> datetime:
    """Calculate expiry datetime"""
    return datetime.utcnow() + timedelta(hours=hours)

def is_expired(expires_at: datetime) -> bool:
    """Check if URL has expired"""
    return expires_at and datetime.utcnow() > expires_at