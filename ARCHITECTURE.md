# URL Shortener - System Architecture

## Architecture Overview

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (HTML/CSS/JS) │◄──►│   (FastAPI)     │◄──►│   (SQLite/PG)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Browser Storage │    │ Rate Limiting   │    │ Indexing        │
│ (localStorage)  │    │ (In-Memory)     │    │ (short_code)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Component Architecture

### 1. Frontend Layer
```
frontend/
├── index.html          # Main application shell
├── css/
│   └── style.css      # Material Design styles
└── js/
    └── app.js         # Application logic
```

**Responsibilities:**
- User interface rendering
- Form validation and submission
- API communication
- Local data persistence
- Real-time user feedback

### 2. Backend Layer
```
backend/
├── main.py            # FastAPI application entry point
├── database.py        # Database models and connection
├── schemas.py         # Pydantic request/response models
├── utils.py           # Utility functions
└── requirements.txt   # Python dependencies
```

**Responsibilities:**
- API endpoint handling
- Business logic processing
- Database operations
- Rate limiting enforcement
- URL validation and generation

### 3. Data Layer
```sql
CREATE TABLE urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    original_url TEXT NOT NULL,
    short_code TEXT UNIQUE NOT NULL,
    clicks INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_short_code ON urls(short_code);
CREATE INDEX idx_created_at ON urls(created_at);
```

## Data Flow Architecture

### 1. URL Creation Flow
```
User Input → Validation → Rate Check → Code Generation → Database Store → Response
     │            │           │            │               │             │
     ▼            ▼           ▼            ▼               ▼             ▼
Frontend     Frontend    Backend      Backend        Database      Frontend
Validation   Feedback    Middleware   Service        Transaction   Display
```

### 2. URL Redirection Flow
```
Short URL → Code Extract → Database Lookup → Click Increment → Redirect
    │            │              │               │              │
    ▼            ▼              ▼               ▼              ▼
Browser      Backend        Database        Database       Browser
Request      Parsing        Query           Update         Response
```

### 3. Analytics Flow
```
Request → Authentication → Database Query → Data Processing → Response
   │           │               │               │              │
   ▼           ▼               ▼               ▼              ▼
Frontend    Backend         Database        Backend        Frontend
Call        Validation      Lookup          Formatting     Display
```

## Security Architecture

### 1. Input Validation Layer
```
┌─────────────────┐
│ Frontend        │ ── URL Format Validation
│ Validation      │ ── Character Restrictions
└─────────────────┘ ── Length Limitations
         │
         ▼
┌─────────────────┐
│ Backend         │ ── Pydantic Validation
│ Validation      │ ── SQL Injection Prevention
└─────────────────┘ ── XSS Protection
```

### 2. Rate Limiting Architecture
```
Request → IP Extraction → Rate Check → Allow/Deny
   │           │             │           │
   ▼           ▼             ▼           ▼
Client      Middleware    In-Memory    Response
Request     Processing    Storage      Generation
```

### 3. CORS Configuration
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],           # Configure for production
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)
```

## Performance Architecture

### 1. Database Optimization
- **Indexing Strategy**: Primary index on `short_code` for O(1) lookups
- **Connection Pooling**: SQLAlchemy session management
- **Query Optimization**: Minimal SELECT statements

### 2. Caching Strategy
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Browser Cache   │    │ Application     │    │ Database        │
│ (Static Assets) │    │ Memory Cache    │    │ (Persistent)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
   CSS/JS/Images          Rate Limiting           URL Mappings
   Material Icons         Recent URLs             Analytics Data
```

### 3. Async Processing
```python
# All endpoints use async/await
@app.post("/api/shorten")
async def shorten_url(url_data: URLCreate, db: Session = Depends(get_db)):
    # Non-blocking database operations
    # Concurrent request handling
```

## Scalability Architecture

### 1. Horizontal Scaling
```
Load Balancer
     │
     ├── FastAPI Instance 1
     ├── FastAPI Instance 2
     └── FastAPI Instance N
             │
             ▼
    Shared Database
```

### 2. Database Scaling
```
Application Layer
       │
       ▼
┌─────────────────┐    ┌─────────────────┐
│ Read Replicas   │    │ Master Database │
│ (Analytics)     │    │ (Write Ops)     │
└─────────────────┘    └─────────────────┘
```

## Deployment Architecture

### 1. Development Environment
```
Developer Machine
├── Backend (localhost:8000)
├── Frontend (file:// or localhost:3000)
└── SQLite Database (local file)
```

### 2. Production Environment
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Load Balancer   │    │ Application     │    │ Database        │
│ (Nginx/HAProxy) │◄──►│ Servers         │◄──►│ (PostgreSQL)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
    SSL Termination        Docker Containers        Connection Pool
    Static File Serving    Auto-scaling             Backup Strategy
```

## Error Handling Architecture

### 1. Error Propagation
```
Database Error → SQLAlchemy → FastAPI → HTTP Response → Frontend Display
      │              │          │           │              │
      ▼              ▼          ▼           ▼              ▼
   Exception      Exception   HTTP Status  JSON Error    User Message
   Handling       Mapping     Code         Response      Toast/Alert
```

### 2. Graceful Degradation
```
Primary Service Failure
         │
         ▼
Fallback Mechanism
         │
         ├── Cached Response (if available)
         ├── Default Error Page
         └── Retry Logic
```

## Monitoring Architecture

### 1. Application Monitoring
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Frontend        │    │ Backend         │    │ Database        │
│ Monitoring      │    │ Monitoring      │    │ Monitoring      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
   User Analytics         API Metrics           Query Performance
   Error Tracking         Response Times        Connection Health
   Performance            Rate Limit Stats      Storage Usage
```

### 2. Health Checks
```python
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "database": "connected",
        "version": "1.0.0"
    }
```

## Technology Stack Architecture

### 1. Backend Stack
```
┌─────────────────┐
│ FastAPI         │ ── Web Framework
├─────────────────┤
│ Uvicorn         │ ── ASGI Server
├─────────────────┤
│ SQLAlchemy      │ ── ORM
├─────────────────┤
│ Pydantic        │ ── Data Validation
├─────────────────┤
│ SQLite/PG       │ ── Database
└─────────────────┘
```

### 2. Frontend Stack
```
┌─────────────────┐
│ HTML5           │ ── Semantic Markup
├─────────────────┤
│ CSS3            │ ── Material Design
├─────────────────┤
│ JavaScript ES6+ │ ── Application Logic
├─────────────────┤
│ Material Icons  │ ── Icon System
├─────────────────┤
│ Inter Font      │ ── Typography
└─────────────────┘
```

## Integration Architecture

### 1. API Integration
```
Frontend ◄──► Backend API ◄──► Database
    │              │              │
    ▼              ▼              ▼
REST Calls    JSON Responses   SQL Queries
Fetch API     HTTP Status      Transactions
Error Handle  Rate Limiting    Indexing
```

### 2. Data Persistence
```
┌─────────────────┐    ┌─────────────────┐
│ Client Storage  │    │ Server Storage  │
│ (localStorage)  │    │ (Database)      │
└─────────────────┘    └─────────────────┘
         │                       │
         ▼                       ▼
   URL History              URL Mappings
   User Preferences         Analytics Data
   Temporary Data           Persistent State
```