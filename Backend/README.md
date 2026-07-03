# TalentVerse Backend API

A modern, production-ready async FastAPI backend for India's creative talent collaboration platform. Features MongoDB Atlas integration, JWT authentication, and cloud file storage.

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+ (recommended) or Python 3.14
- MongoDB Atlas account
- Cloudinary account (optional, for image storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd Project/Backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your actual MongoDB URI, JWT secret, etc.
   ```

5. **Run the server**
   ```bash
   python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

6. **Access the API**
   - **API Base**: http://localhost:8000/api
   - **Interactive Docs**: http://localhost:8000/api/docs (Swagger UI)
   - **Alternative Docs**: http://localhost:8000/api/redoc (ReDoc)
   - **Health Check**: http://localhost:8000/api/health

---

## 📁 Project Structure

```
Backend/
├── config/
│   ├── database.py      # MongoDB connection, pooling, and indexes
│   ├── settings.py      # Environment configuration (Pydantic BaseSettings)
│   └── __init__.py
├── middleware/
│   ├── auth.py          # JWT token creation and verification
│   └── __init__.py
├── models/
│   ├── schemas.py       # Pydantic models for data validation
│   └── __init__.py
├── routes/
│   ├── auth.py          # /register, /login, /me
│   ├── users.py         # User profiles and search
│   ├── jobs.py          # Job postings and applications
│   ├── portfolio.py     # Portfolio items and verification
│   ├── collaborations.py # Collaboration management
│   ├── companies.py     # Company profiles
│   └── __init__.py
├── utils/
│   ├── helpers.py       # Serialization and utility functions
│   ├── trust_score.py   # Trust score calculation
│   └── __init__.py
├── uploads/             # Local file uploads directory
├── main.py              # FastAPI application entry point
├── seed.py              # Database initialization script
├── requirements.txt     # Python package dependencies
├── .env.example         # Environment variable template
├── .gitignore           # Git ignore rules
└── README.md            # This documentation
```

---

## 🔐 Environment Configuration

Create a `.env` file in the Backend folder based on `.env.example`:

```env
# MongoDB Atlas Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.xxxxx.mongodb.net/?appName=TalentVerse
DB_NAME=Talentverse

# JWT Authentication
SECRET_KEY=your-super-secret-key-change-this-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# Cloudinary File Storage (optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Server Configuration
ENVIRONMENT=production       # or 'development'
HOST=0.0.0.0
PORT=8000
DEBUG=False

# CORS (Frontend URLs)
FRONTEND_URL=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com,http://localhost:3000
```

---

## 📚 API Endpoints

### 🔑 Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user profile |

### 👥 Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/{user_id}` | Get user profile |
| PUT | `/api/users/{user_id}` | Update user profile |
| GET | `/api/users/search` | Search users |

### 💼 Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs` | List all job postings |
| POST | `/api/jobs` | Create new job posting (recruiter only) |
| GET | `/api/jobs/{job_id}` | Get job details |
| PUT | `/api/jobs/{job_id}` | Update job posting |
| DELETE | `/api/jobs/{job_id}` | Delete job posting |
| POST | `/api/jobs/{job_id}/apply` | Apply for a job |

### 🎨 Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio` | List portfolio items |
| POST | `/api/portfolio/upload` | Upload portfolio item |
| GET | `/api/portfolio/{item_id}` | Get portfolio item details |
| DELETE | `/api/portfolio/{item_id}` | Delete portfolio item |

### 🤝 Collaborations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/collaborations` | List collaborations |
| POST | `/api/collaborations` | Create collaboration |
| GET | `/api/collaborations/{collab_id}` | Get collaboration details |
| PUT | `/api/collaborations/{collab_id}` | Update collaboration |
| DELETE | `/api/collaborations/{collab_id}` | Delete collaboration |
| POST | `/api/collaborations/{collab_id}/interest` | Express interest |

### 🏢 Companies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/companies` | List companies |
| POST | `/api/companies` | Create company profile |
| GET | `/api/companies/{company_id}` | Get company details |
| PUT | `/api/companies/{company_id}` | Update company profile |

### 🏥 Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health check |

---

## 🛡️ Security Features

✅ **JWT Authentication** - Secure token-based user authentication
✅ **Password Hashing** - Bcrypt for secure password storage
✅ **CORS Protection** - Restricted cross-origin requests
✅ **Environment Secrets** - Sensitive data in `.env` (excluded from git)
✅ **Input Validation** - Pydantic models for strict request validation
✅ **Error Handling** - Comprehensive exception handling and logging
✅ **Rate Limiting** - (Ready for implementation)
✅ **Database Indexing** - Optimized queries for performance

---

## 📦 Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | FastAPI | 0.115.5 |
| ASGI Server | Uvicorn | 0.32.1 |
| Database | MongoDB Atlas | Latest |
| Async Driver | Motor | 3.6.0 |
| Validation | Pydantic | 2.10.3 |
| Authentication | python-jose | 3.3.0 |
| Password Hashing | Passlib + Bcrypt | 1.7.4 + 5.0.0 |
| Email Validation | email-validator | 2.3.0 |
| File Storage | Cloudinary | 1.41.0 |

---

## 🧪 Testing & Validation

### Health Check
```bash
curl http://localhost:8000/api/health
```

Response:
```json
{
  "status": "healthy",
  "service": "TalentVerse API",
  "environment": "production"
}
```

### User Registration
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123!",
    "role": "CREATIVE"
  }'
```

---

## 🚀 Deployment

### Using Gunicorn (Production)
```bash
pip install gunicorn
gunicorn main:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 \
  --access-logfile - \
  --error-logfile -
```

### Using Docker
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV ENVIRONMENT=production
ENV DEBUG=False

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Build & Run Docker
```bash
docker build -t talentverse-api .
docker run -p 8000:8000 --env-file .env talentverse-api
```

### Production Checklist
- [ ] Set `ENVIRONMENT=production`
- [ ] Set `DEBUG=False`
- [ ] Use strong `SECRET_KEY` (minimum 32 characters)
- [ ] Configure proper CORS `ALLOWED_ORIGINS`
- [ ] Enable MongoDB Atlas IP whitelist
- [ ] Set up monitoring and logging
- [ ] Use HTTPS in production
- [ ] Configure rate limiting
- [ ] Set up automated backups

---

## 📝 Development

### Code Standards
- Follow **PEP 8** guidelines
- Use **type hints** for all functions
- Document functions with **docstrings**
- Keep functions focused and testable

### Useful Commands
```bash
# Format code with Black
black .

# Lint with Flake8
flake8 .

# Type checking with mypy
mypy .

# Run with debug logging
python -m uvicorn main:app --reload --log-level debug

# Run tests (if available)
pytest tests/ -v
```

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
RuntimeError: MONGODB_URI is missing from .env
```
**Solution**: Ensure `MONGODB_URI` is set in `.env` file

### JWT Token Invalid
```
HTTPException: Could not validate credentials
```
**Causes**:
- Token expired
- Token modified
- Wrong `SECRET_KEY`
- Wrong `ALGORITHM`

### CORS Error in Browser
```
Access-Control-Allow-Origin header missing
```
**Solution**: Add your frontend URL to `ALLOWED_ORIGINS` in `.env`

### Database Indexes Error
⚠️ **Warning**: This is non-fatal and appears on first run
**Solution**: Indexes will be created automatically

---

## 🔄 Version History

- **v1.0.0** (May 2026) - Initial Production Release
  - ✅ User authentication (JWT)
  - ✅ User profiles and trust scoring
  - ✅ Job postings and applications
  - ✅ Portfolio management
  - ✅ Collaborations system
  - ✅ Company profiles
  - ✅ MongoDB Atlas integration
  - ✅ Cloudinary file storage
  - ✅ Production-ready configuration

---

## 📄 License

Copyright © 2026 TalentVerse. All rights reserved.

---

## 👥 Support

For issues or questions:
1. Check this documentation
2. Review API docs at `/api/docs`
3. Check error logs in terminal
4. Contact the development team

**Last Updated**: May 2026

---

## Quick Start

### 1. Clone & install

```bash
cd talentverse-backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env — fill in your Atlas URI, JWT secret, Cloudinary keys
```

**Minimum required in `.env`:**
```
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/?retryWrites=true&w=majority
DB_NAME=talentverse
SECRET_KEY=your_random_64_char_string
```

### 3. Seed demo data

```bash
python seed.py
# → Creates companies, jobs, collaborations, and demo user
# → Demo login: dayakar@talentverse.com / password123
```

### 4. Run dev server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Visit **http://localhost:8000/docs** for the interactive Swagger UI.

---

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user → returns JWT + user |
| POST | `/api/auth/login` | Email/password login → JWT + user |
| GET  | `/api/auth/me` | Get current user (Bearer token) |

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/users/dashboard` | Stats, chart data for logged-in user |
| GET  | `/api/users/{id}` | Public profile |
| PATCH | `/api/users/me` | Update profile |

### Jobs
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/jobs/` | List with filters: `category`, `search`, `type`, `location` |
| GET  | `/api/jobs/{id}` | Job detail |
| POST | `/api/jobs/` | Create (Recruiter only) |
| POST | `/api/jobs/{id}/apply` | Apply (checks trust score) |
| DELETE | `/api/jobs/{id}` | Delete own listing |

### Portfolio
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/portfolio/` | List (own or `?user_id=`) |
| POST | `/api/portfolio/upload` | Multipart upload → Cloudinary → AI verify |
| DELETE | `/api/portfolio/{id}` | Delete + remove from Cloudinary |

### Collaborations
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/collaborations/` | List with filters |
| GET  | `/api/collaborations/{id}` | Detail |
| POST | `/api/collaborations/` | Create |
| POST | `/api/collaborations/{id}/interest` | Toggle interest |
| DELETE | `/api/collaborations/{id}` | Delete own |

### Companies
| Method | Path | Description |
|--------|------|-------------|
| GET  | `/api/companies/` | All companies |
| GET  | `/api/companies/{id}` | Company + its jobs |

---

## Connecting to the React Frontend

In your Vite frontend, create `src/api/client.js`:

```js
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('tv_token');
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) throw await res.json();
  return res.json();
}
```

Replace mock data imports with `apiFetch` calls e.g.:
```js
// Before:  import { mockJobs } from '../data/mockData.js'
// After:
const jobs = await apiFetch('/api/jobs/?category=Photography');
```

---

## Trust Score

Scores are recalculated automatically on every portfolio upload/delete.

| Range | Level |
|-------|-------|
| 90–100 | Legend |
| 75–89  | Expert |
| 60–74  | Professional |
| 40–59  | Rising Star |
| 0–39   | Newcomer |

---

## MongoDB Atlas Setup

1. Create a free M0 cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Add a database user with read/write to `talentverse`
3. Allow your IP in Network Access (or `0.0.0.0/0` for dev)
4. Copy the connection string into `MONGODB_URI` in `.env`

Collections created automatically: `users`, `jobs`, `portfolio`, `collaborations`, `companies`, `job_applications`
