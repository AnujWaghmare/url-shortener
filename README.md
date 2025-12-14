# High-Performance URL Shortener

A scalable URL shortener built with FastAPI backend and modern web frontend.

## Features

### Backend (FastAPI)
- **URL Shortening**: Base62 encoding with collision prevention
- **Fast Redirection**: Optimized `/r/{short_code}` endpoint
- **Analytics**: Click tracking and timestamped access logs
- **Security**: Rate limiting, URL validation, expiry support
- **Performance**: Async endpoints, database indexing

### Frontend (HTML/CSS/JS)
- **Modern UI**: Responsive design with gradient backgrounds
- **Real-time Validation**: URL format checking
- **Analytics Dashboard**: Click counts and status tracking
- **User Experience**: Loading states, copy-to-clipboard, error handling

## Quick Start

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
Open `frontend/index.html` in your browser or serve with:
```bash
cd frontend
python -m http.server 3000
Open http://localhost:3000 in browser
```

## API Endpoints

- `POST /api/shorten` - Create short URL
- `GET /r/{short_code}` - Redirect to original URL  
- `GET /api/analytics/{short_code}` - Get URL analytics
- `DELETE /api/expire/{short_code}` - Manually expire URL

## Architecture

### Short Code Generation
- Base62 encoding (a-z, A-Z, 0-9)
- 6-character default length
- Collision detection with fallback to 8 characters
- Custom alias support

### Security Features
- Rate limiting (10 requests/minute per IP)
- URL validation (http/https only)
- Expiry support (1 hour to 1 month)
- CORS configuration

### Database Schema
```sql
CREATE TABLE urls (
    id INTEGER PRIMARY KEY,
    original_url TEXT NOT NULL,
    short_code TEXT UNIQUE NOT NULL,
    clicks INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    is_active BOOLEAN DEFAULT TRUE
);
```

## Tech Stack

**Backend**: Python 3.10+, FastAPI, SQLAlchemy, SQLite, Uvicorn
**Frontend**: HTML5, CSS3 (Flexbox/Grid), Vanilla JavaScript (ES6+)
**Database**: SQLite (production: PostgreSQL recommended)

## Performance Optimizations

- Async/await throughout FastAPI
- Database indexing on `short_code`
- Efficient Base62 encoding
- Minimal frontend dependencies
- CSS Grid/Flexbox for responsive layout

## Production Considerations

- Replace SQLite with PostgreSQL
- Add Redis for caching
- Implement proper logging
- Add API authentication
- Use environment variables for configuration
- Add Docker containerization