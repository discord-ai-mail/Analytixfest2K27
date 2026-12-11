# AnalytixFest 2K27 — FastAPI + Supabase MVP Backend

## 1. Create Supabase Tables
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and run [`supabase_schema.sql`](./supabase_schema.sql).

## 2. Configure Secrets in `.env`
1. Copy `backend/.env.example` to `backend/.env` (already created for local dev).
2. Fill in your Supabase credentials from **Supabase Dashboard → Project Settings → API**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (backend only — never expose this in Vite/frontend `.env`)
3. Optionally copy root `.env.example` to `.env` if you want to override `VITE_API_BASE_URL`.

## 3. Install Dependencies & Seed Events
From `backend/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.seed
```

## 4. Run the API Server
From `backend/`:

```powershell
uvicorn app.main:app --reload --port 8000
```

- Swagger UI: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/api/health`

## 5. Run the Frontend
From the repository root:

```powershell
npm run dev
```

Vite proxies `/api/*` requests to `http://localhost:8000` automatically during local development.

