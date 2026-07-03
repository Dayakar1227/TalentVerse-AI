# TalentVerse AI

A platform for India's creative talent to collaborate, share work, and grow.

## Stack

- **Frontend**: React 19 + Vite + Tailwind CSS
- **Backend**: FastAPI + Python 3.11
- **Database**: MongoDB Atlas
- **Auth**: JWT (python-jose + passlib/bcrypt)

## Project Structure

```
Project/
├── Backend/          # FastAPI backend
│   ├── config/       # Settings, database connection
│   ├── middleware/   # JWT auth
│   ├── models/       # Pydantic schemas
│   ├── routes/       # API endpoints
│   ├── utils/        # Helpers
│   ├── main.py       # App entry point
│   └── requirements.txt
└── frontnend/        # React frontend
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   └── lib/api.js
    └── package.json
```

## Setup

### Backend

```bash
cd Backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env       # Fill in your values
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend

```bash
cd frontnend
npm install
npm run dev
```

API docs available at `http://localhost:8000/api/docs`
