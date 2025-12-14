# URL Shortener - Setup & Installation Guide

## Prerequisites

### System Requirements
- **Python**: 3.10 or higher
- **Node.js**: 16+ (optional, for serving frontend)
- **Git**: Latest version
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### Development Tools (Recommended)
- **IDE**: VS Code, PyCharm, or similar
- **API Testing**: Postman, Insomnia, or curl
- **Database Browser**: DB Browser for SQLite

## Quick Start (5 Minutes)

### 1. Clone Repository
```bash
git clone <repository-url>
cd URLShortner
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```
✅ Backend running at: http://localhost:8000

### 3. Frontend Setup
```bash
cd ../frontend
# Option 1: Direct file access
open index.html

# Option 2: Local server (recommended)
python -m http.server 3000
```
✅ Frontend running at: http://localhost:3000

### 4. Test the Application
1. Open frontend URL in browser
2. Enter a long URL (e.g., https://example.com/very-long-url)
3. Click "Generate Short URL"
4. Copy and test the short URL

## Detailed Installation

### Backend Installation

#### 1. Create Virtual Environment (Recommended)
```bash
cd backend

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### 2. Install Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

#### 3. Verify Installation
```bash
python -c "import fastapi, uvicorn, sqlalchemy, pydantic; print('All dependencies installed successfully')"
```

#### 4. Run Backend Server
```bash
# Development mode (with auto-reload)
python main.py

# Production mode
uvicorn main:app --host 0.0.0.0 --port 8000

# Custom configuration
uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```

### Frontend Installation

#### Option 1: Static File Serving
```bash
cd frontend

# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

#### Option 2: HTTP Server
```bash
cd frontend

# Python HTTP Server
python -m http.server 3000

# Node.js HTTP Server (if available)
npx http-server -p 3000

# PHP Server (if available)
php -S localhost:3000
```

#### Option 3: Live Server (VS Code Extension)
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Configuration

### Backend Configuration

#### Environment Variables
Create `.env` file in backend directory:
```env
# Database Configuration
DATABASE_URL=sqlite:///./urls.db
# For PostgreSQL: postgresql://user:password@localhost/dbname

# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=True

# Security Configuration
RATE_LIMIT_PER_MINUTE=10
SECRET_KEY=your-secret-key-here

# CORS Configuration
ALLOWED_ORIGINS=["http://localhost:3000", "http://127.0.0.1:3000"]
```

#### Database Configuration
```python
# For SQLite (Development)
DATABASE_URL = "sqlite:///./urls.db"

# For PostgreSQL (Production)
DATABASE_URL = "postgresql://username:password@localhost:5432/urlshortener"

# For MySQL (Alternative)
DATABASE_URL = "mysql://username:password@localhost:3306/urlshortener"
```

### Frontend Configuration

#### API Base URL
Update in `js/app.js`:
```javascript
class URLShortener {
    constructor() {
        // Development
        this.apiBase = 'http://localhost:8000';
        
        // Production
        // this.apiBase = 'https://your-domain.com';
    }
}
```

#### Custom Styling
Modify `css/style.css` for branding:
```css
:root {
    --primary-color: #3b82f6;    /* Blue */
    --secondary-color: #64748b;  /* Gray */
    --success-color: #10b981;    /* Green */
    --error-color: #ef4444;      /* Red */
    --font-family: 'Inter', sans-serif;
}
```

## Database Setup

### SQLite (Default - Development)
```bash
# Database file is created automatically
# Location: backend/urls.db
# No additional setup required
```

### PostgreSQL (Production)
```bash
# Install PostgreSQL
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS (Homebrew)
brew install postgresql

# Windows (Download from postgresql.org)

# Create database
sudo -u postgres createdb urlshortener

# Create user
sudo -u postgres createuser --interactive

# Update DATABASE_URL in .env file
```

### MySQL (Alternative)
```bash
# Install MySQL
# Ubuntu/Debian
sudo apt-get install mysql-server

# macOS (Homebrew)
brew install mysql

# Create database
mysql -u root -p
CREATE DATABASE urlshortener;
CREATE USER 'urluser'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON urlshortener.* TO 'urluser'@'localhost';

# Update DATABASE_URL in .env file
```

## Development Setup

### IDE Configuration

#### VS Code Settings
Create `.vscode/settings.json`:
```json
{
    "python.defaultInterpreterPath": "./backend/venv/bin/python",
    "python.linting.enabled": true,
    "python.linting.pylintEnabled": true,
    "python.formatting.provider": "black",
    "editor.formatOnSave": true,
    "files.associations": {
        "*.html": "html",
        "*.css": "css",
        "*.js": "javascript"
    }
}
```

#### Launch Configuration
Create `.vscode/launch.json`:
```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "FastAPI",
            "type": "python",
            "request": "launch",
            "program": "${workspaceFolder}/backend/main.py",
            "console": "integratedTerminal",
            "cwd": "${workspaceFolder}/backend"
        }
    ]
}
```

### Git Configuration
Create `.gitignore`:
```gitignore
# Python
__pycache__/
*.pyc
*.pyo
*.pyd
.Python
venv/
env/
.env

# Database
*.db
*.sqlite
*.sqlite3

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/
```

## Testing Setup

### Backend Testing
```bash
cd backend

# Install testing dependencies
pip install pytest pytest-asyncio httpx

# Create test file
# tests/test_main.py

# Run tests
pytest
pytest -v
pytest --cov=main
```

### Frontend Testing
```bash
cd frontend

# Manual testing checklist
# 1. URL validation
# 2. Form submission
# 3. Copy functionality
# 4. Tab navigation
# 5. Responsive design
# 6. Error handling
```

## Production Deployment

### Docker Setup
Create `Dockerfile`:
```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .
COPY frontend/ ./static/

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/urlshortener
    depends_on:
      - db

  db:
    image: postgres:13
    environment:
      - POSTGRES_DB=urlshortener
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/frontend;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /r/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Find process using port
netstat -tulpn | grep :8000
lsof -i :8000

# Kill process
kill -9 <PID>

# Use different port
uvicorn main:app --port 8001
```

#### 2. Module Not Found
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # Linux/macOS
venv\Scripts\activate     # Windows

# Reinstall dependencies
pip install -r requirements.txt
```

#### 3. Database Connection Error
```bash
# Check database file permissions
ls -la urls.db

# Reset database
rm urls.db
python main.py  # Recreates database
```

#### 4. CORS Issues
```javascript
// Update CORS settings in main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Add your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### 5. Frontend Not Loading
```bash
# Check file paths
ls -la frontend/

# Verify server is running
curl http://localhost:3000

# Check browser console for errors
# F12 -> Console tab
```

### Performance Issues

#### 1. Slow Database Queries
```sql
-- Check if indexes exist
.schema urls

-- Create missing indexes
CREATE INDEX IF NOT EXISTS idx_short_code ON urls(short_code);
CREATE INDEX IF NOT EXISTS idx_created_at ON urls(created_at);
```

#### 2. High Memory Usage
```bash
# Monitor memory usage
top -p $(pgrep -f "python main.py")

# Optimize database connections
# Reduce connection pool size in database.py
```

### Security Checklist

- [ ] Change default secret keys
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Validate all user inputs
- [ ] Use environment variables for secrets
- [ ] Enable database connection encryption
- [ ] Set up proper firewall rules

## Support & Resources

### Documentation
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **SQLAlchemy Docs**: https://docs.sqlalchemy.org/
- **Material Design**: https://material.io/design

### Community
- **GitHub Issues**: Report bugs and feature requests
- **Stack Overflow**: Tag questions with `fastapi` and `url-shortener`
- **Discord/Slack**: Join development community

### Monitoring
- **Health Check**: http://localhost:8000/docs
- **API Documentation**: http://localhost:8000/docs
- **Database Admin**: Use DB Browser for SQLite