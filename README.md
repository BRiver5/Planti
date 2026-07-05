# Planti

Track, water, watch them grow.

Plant-watering reminder and tracking app. Expo/React Native + TypeScript frontend, FastAPI + SQLAlchemy + SQLite backend. Anonymous device-UUID identity, no login.

## Structure

- `app/` — Expo (SDK 54) React Native TypeScript frontend
- `backend/` — FastAPI + SQLAlchemy service

## Development

**Frontend:**
```
cd app
npm start
```

**Backend:**
```
cd backend
uvicorn app.main:app --reload
```
