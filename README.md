# NEXUS AI – Multi-Industry Intelligent Data Analytics Using AI Agents

A modular, single-engine analytics application supporting industry-specific configurations (**Retail**, **Manufacturing**, **Healthcare**, **Banking**).

## Current Status: Phase 1 (Core Skeleton & Data Layer)
- **Backend (`backend/`)**: FastAPI + Dual-SQLite (`app_metadata.db` & `analytics_data.db`) + Pandas/NumPy CSV/XLSX validation and profiling.
- **Frontend (`frontend/`)**: React + Vite + Tailwind CSS workspace for dataset upload, schema inspection, and data quality profiling.

## Running Locally (Windows PowerShell)

### 1. Backend
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend
```powershell
cd frontend
npm run dev
```
