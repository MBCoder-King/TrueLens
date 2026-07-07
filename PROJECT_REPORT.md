# 📋 AI Marathon — Project Analysis Report

> **Generated:** 2026-04-03 | **Analyst:** Antigravity AI  
> **Project Location:** `c:\Users\MOHIT\VS Code\AI Marathon`

---

## 1. Executive Summary

**TrueLens** (also branded as **TruthGuard** on the homepage footer) is an AI-powered media forensics platform designed to detect deepfakes, synthetic images, AI-generated text, and manipulated audio/video. It is a full-stack web application built for journalists, legal professionals, and security researchers. The project follows a clean two-service architecture: a **Python/FastAPI ML backend** and a **Next.js/TypeScript frontend**, containerised with Docker Compose.

---

## 2. Project Structure

```
AI Marathon/
├── backend/                  # Python FastAPI + PyTorch ML service
│   ├── main.py               # API routes & background task orchestration
│   ├── ml_engine.py          # Core ML inference pipeline (HuggingFace models)
│   ├── models.py             # SQLAlchemy ORM models (User, AnalysisJob, ForensicLog)
│   ├── database.py           # SQLite database setup + session dependency
│   ├── requirements.txt      # Python dependencies
│   ├── Dockerfile            # Backend container build
│   └── forensics.db          # SQLite database (runtime artifact)
│
├── frontend/                 # Next.js 16 / React 19 frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx      # Home / Landing page
│   │   │   ├── layout.tsx    # Root layout (Navbar, fonts, global styles)
│   │   │   ├── globals.css   # Global CSS + design tokens
│   │   │   ├── analyze/      # File upload & trigger page
│   │   │   ├── dashboard/    # Results dashboard page
│   │   │   └── profile/      # User profile page (exists as a dir)
│   │   └── components/
│   │       ├── Navbar.tsx            # Fixed top navigation bar
│   │       ├── UploadZone.tsx        # Drag/click file uploader with polling
│   │       └── DetectionDashboard.tsx # Results display with XAI findings
│   ├── package.json          # Node dependencies
│   └── Dockerfile            # Frontend container build
│
├── docs/                     # Placeholder documentation files (all empty)
│   ├── AFD.md  BRD.md  FRD.md  PRD.md  TRD.md
│
├── docker-compose.yml        # Orchestrates backend + frontend containers
└── .vscode/                  # VS Code workspace settings
```

---

## 3. Technology Stack

### 3.1 Backend

| Category | Technology | Notes |
|---|---|---|
| Web Framework | **FastAPI** ≥ 0.111 | Async, OpenAPI auto-docs |
| ASGI Server | **Uvicorn** ≥ 0.30 | Production-ready ASGI |
| Database | **SQLite** + **SQLAlchemy** ≥ 2.0 | File-based DB (`forensics.db`) |
| ML Framework | **PyTorch** ≥ 2.0 | CPU inference (no GPU required) |
| ML Models | **HuggingFace Transformers** ≥ 4.31 | `pipeline()` abstraction |
| Image Processing | **Pillow** ≥ 10.0, **OpenCV (headless)** ≥ 4.8 | Image open + video frame extraction |
| Auth | **bcrypt** via `passlib` | Password hashing |
| File Handling | `python-multipart` | Multipart form upload |
| Audio (Planned) | **librosa** ≥ 0.10 | Listed in requirements, not yet wired |

### 3.2 Frontend

| Category | Technology | Notes |
|---|---|---|
| Framework | **Next.js 16.1.6** | App Router (server + client components) |
| UI Library | **React 19.2.3** | Concurrent features |
| Language | **TypeScript 5** | Strict typing |
| Styling | **Tailwind CSS 4** | Utility-first CSS |
| Animation | **Framer Motion 12** | Listed as dependency |
| Icons | **Lucide React** | SVG icon set |
| Fonts | **Inter + Roboto** (Google Fonts) | Via `next/font` |

### 3.3 Infrastructure

| Category | Technology |
|---|---|
| Containerisation | **Docker + Docker Compose 3.8** |
| Backend Port | `8000` |
| Frontend Port | `3000` |
| Environment Config | `.env` via `NEXT_PUBLIC_API_URL` |

---

## 4. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Browser (User)                    │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP
               ┌───────▼───────┐
               │  Next.js 16   │ :3000
               │  (Frontend)   │
               │  - Landing    │
               │  - Upload     │
               │  - Dashboard  │
               └───────┬───────┘
                       │ REST API (CORS: localhost:3000)
               ┌───────▼───────┐
               │  FastAPI      │ :8000
               │  (Backend)    │
               │  - /v1/forensics/*  │
               │  - /v1/auth/*       │
               │  - /v1/users/*      │
               └───────┬───────┘
          ┌────────────┴────────────┐
          │                         │
   ┌──────▼──────┐         ┌────────▼───────┐
   │  SQLite DB  │         │  ML Engine     │
   │ forensics.db│         │  (Background   │
   │  - users    │         │   Tasks)       │
   │  - jobs     │         │  - Image ViT   │
   │  - logs     │         │  - Text RoBERTa│
   └─────────────┘         │  - Video (CV2) │
                           └────────────────┘
```

### Request Flow (File Analysis)
1. User uploads file via **UploadZone** → `POST /v1/forensics/analyze`
2. FastAPI saves file to `temp_uploads/`, creates an `AnalysisJob` DB record (status: `processing`)
3. A **FastAPI BackgroundTask** runs `analyze_media()` asynchronously
4. Frontend polls `GET /v1/forensics/status/{taskId}` every 2 seconds
5. On `completed`, frontend redirects to `/dashboard?taskId=...`
6. Dashboard fetches `GET /v1/forensics/report/{taskId}` and renders findings

---

## 5. Machine Learning Pipeline

### 5.1 Models Used

| Media Type | Model | Source |
|---|---|---|
| **Image** | `umm-maybe/AI-image-detector` | HuggingFace — Vision Transformer fine-tuned on SD/Midjourney |
| **Text** | `roberta-base-openai-detector` | HuggingFace — RoBERTa fine-tuned to detect GPT-written text |
| **Video** | Reuses Image model frame-by-frame | 5 equidistant frames sampled via OpenCV |
| **Audio** | Not yet implemented | `librosa` installed but pipeline not wired |

### 5.2 Inference Logic

- **Image:** Opens with Pillow, feeds to `image_detector` pipeline, checks for `artificial` label
- **Text:** Reads first 1000 chars (RoBERTa 512-token limit), checks for `Fake` label
- **Video:** Samples 5 frames via `cv2.VideoCapture`, averages per-frame scores, votes for majority
- **Output:** Returns `global_score` (0.0–1.0), `findings[]` list with `category`, `details`, `confidence`, `color`

### 5.3 XAI (Explainable AI) Output

Each finding includes:
- **Category name** (e.g., "Frame-by-Frame Video Scan")
- **Plain-English explanation** (non-technical language for end users)
- **Confidence percentage** (shown as coloured progress bar)
- **Traffic-light colour** (`red` = fake, `amber` = caution, `green` = authentic)

---

## 6. Database Schema

### `users` Table
| Column | Type | Notes |
|---|---|---|
| `uuid` | String (PK) | Auto-generated UUID |
| `email` | String (unique) | User email |
| `password_hash` | String | bcrypt hash |
| `name` | String | Display name |
| `photo_url` | String | Avatar URL |
| `auth_provider` | String | Default: `local` |
| `tier` | String | Default: `free` |

### `analysis_jobs` Table
| Column | Type | Notes |
|---|---|---|
| `job_id` | String (PK) | Auto UUID |
| `user_id` | String (nullable) | Linked user (nullable for anon) |
| `status` | String | `pending` / `processing` / `completed` / `error` |
| `media_type` | String | MIME type from upload |
| `global_score` | Float (nullable) | 0.0–1.0 AI-generation confidence |
| `created_at` | DateTime | UTC timestamp |

### `forensic_logs` Table
| Column | Type | Notes |
|---|---|---|
| `id` | Integer (PK) | Auto-increment |
| `job_id` | String (indexed) | FK to `analysis_jobs` |
| `technical_findings_json` | String | JSON-serialised findings array |
| `model_version` | String | Default: `v1.0.0-cyberpunk` |

---

## 7. API Endpoints

### Forensics
| Method | Path | Description |
|---|---|---|
| `POST` | `/v1/forensics/analyze` | Upload file, start ML analysis (returns `task_id`) |
| `GET` | `/v1/forensics/status/{task_id}` | Poll job status + score |
| `GET` | `/v1/forensics/report/{task_id}` | Fetch full findings report |

### Authentication
| Method | Path | Description |
|---|---|---|
| `POST` | `/v1/auth/signup` | Register new user |
| `POST` | `/v1/auth/login` | Authenticate user, return profile |

### User Profiles
| Method | Path | Description |
|---|---|---|
| `GET` | `/v1/users/profile/{user_id}` | Fetch user profile |
| `PUT` | `/v1/users/profile/{user_id}` | Update name / avatar |

---

## 8. Frontend Pages & Components

### Pages

| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | Landing page — Hero, Stats strip, Features grid, How it Works, CTA, Footer |
| `/analyze` | `app/analyze/` | File upload interface (using `UploadZone`) |
| `/dashboard` | `app/dashboard/page.tsx` | Results display (uses `DetectionDashboard`, needs `?taskId=` param) |
| `/profile` | `app/profile/` | User profile (directory exists, details unknown) |

### Components

| Component | Purpose |
|---|---|
| `Navbar.tsx` | Fixed top bar with links to Home, Analyze, Dashboard |
| `UploadZone.tsx` | Click/drag file upload; polls status API; auto-routes to dashboard on completion |
| `DetectionDashboard.tsx` | Full results view: score meter, badge (HIGH RISK / AUTHENTIC), XAI findings panel |

### Design System
- **Theme:** Dark (cyberpunk), black background, electric purple + cyber blue accents
- **Custom CSS tokens:** `electric-purple`, `cyber-blue`, `crimson-red`, `emerald-green`, `amber`
- **Effects:** `glass-panel` (backdrop blur), `glow-text-purple`, `glow-box-purple`
- **Animations:** Ambient radial blurs with `animate-pulse`, spinning rings in hero sphere

---

## 9. Supported File Types

| Type | Extensions | ML Pipeline |
|---|---|---|
| Image | `.jpg`, `.png` | `umm-maybe/AI-image-detector` (ViT) |
| Video | `.mp4` | 5-frame sample → Image ViT |
| Text | `.txt`, `.pdf` | `roberta-base-openai-detector` |
| Audio | `.wav` | ⚠️ *Planned — librosa installed but not wired* |

---

## 10. Docker Deployment

```yaml
# docker-compose.yml summary
services:
  backend:  port 8000, volume-mounts ./backend, SQLite DB, always restart
  frontend: port 3000, volume-mounts ./frontend, depends on backend, always restart
```

Both services use custom Dockerfiles located in their respective directories. The frontend service passes `NEXT_PUBLIC_API_URL=http://localhost:8000` as an env variable to configure the API base URL.

---

## 11. Issues & Observations

### 🔴 Critical / Bugs
| Issue | Details |
|---|---|
| **No JWT / Session Auth** | Login endpoint returns user data but no token. There is no auth middleware protecting any endpoint. Anyone can fetch any user profile with a known UUID. |
| **Audio pipeline not implemented** | `librosa` is in `requirements.txt` but no `_analyze_audio()` function exists in `ml_engine.py`. Audio uploads fall through to the "Unsupported Media" fallback path. |
| **DB session in background task** | `real_forensic_analysis_task` receives a `Session` object from the HTTP request cycle. This can cause `DetachedInstanceError` or thread-safety issues in SQLAlchemy under load. |
| **Brand inconsistency** | Navbar says **TrueLens** but footer brands as **TruthGuard**. The `layout.tsx` metadata also uses **TrueLens \| Forensics**. |

### 🟡 Warnings / Technical Debt
| Issue | Details |
|---|---|
| **CPU-only inference** | All PyTorch models run on CPU (`device="cpu"`). This makes video analysis very slow even for 5 frames. |
| **Anonymous scans allowed** | `user_id` is nullable in `AnalysisJob` — scans are not tied to accounts. |
| **No file size / type validation** | The backend does not validate file MIME types or impose size limits before saving to disk. |
| **No pagination** | No `/v1/forensics/list` or history endpoint exists yet, despite the dashboard showing "My Scans / History" nav items (non-functional). |
| **Docs folder empty** | All 5 docs files (`PRD.md`, `BRD.md`, `FRD.md`, `TRD.md`, `AFD.md`) are empty placeholders. |
| **`any` type usage** | `DetectionDashboard.tsx` uses `any` for `reportData` and findings — should be typed for safety. |

### 🟢 Strengths
| Strength | Details |
|---|---|
| **Clean modular separation** | ML logic cleanly separated into `ml_engine.py`, API in `main.py`, schema in `models.py` |
| **Real ML models** | Uses actual pre-trained HuggingFace models, not mocks |
| **User-friendly XAI** | Plain-English findings with colour-coded confidence bars — great UX for non-technical users |
| **Polling pattern** | Frontend polling + auto-redirect is a practical approach for long async jobs |
| **Docker-ready** | Full Compose setup for easy deployment |
| **Cyberpunk design quality** | Visually impressive dark UI with consistent design tokens and micro-animations |

---

## 12. Feature Completeness Matrix

| Feature | Backend | Frontend | Status |
|---|---|---|---|
| Image Deepfake Detection | ✅ | ✅ | **Complete** |
| Video Deepfake Detection | ✅ | ✅ | **Complete** |
| AI Text Detection | ✅ | ✅ | **Complete** |
| Audio Clone Detection | ❌ | ✅ (UI) | **Backend Missing** |
| User Registration | ✅ | ❌ (no signup page) | **Frontend Missing** |
| User Login | ✅ | ❌ (no login page) | **Frontend Missing** |
| User Profile View/Edit | ✅ | ❌ (page dir exists, not built) | **Frontend Missing** |
| Scan History | ❌ | ❌ (nav item exists) | **Not Implemented** |
| API Key Management | ❌ | ❌ (nav item exists) | **Not Implemented** |
| JWT Authentication | ❌ | ❌ | **Not Implemented** |
| Pricing / Tiers | ❌ | ❌ (footer link only) | **Not Implemented** |

---

## 13. Recommended Next Steps

### High Priority
1. **Implement JWT authentication** — Add `python-jose` or `authlib`, return token on login, protect sensitive routes
2. **Implement audio analysis** — Wire `librosa` into a `_analyze_audio()` function in `ml_engine.py`
3. **Fix DB session in background tasks** — Create a new session inside the background task, not pass one from the request
4. **Add file validation** — Validate MIME type and enforce max file size (e.g., 50 MB) on upload

### Medium Priority
5. **Build auth pages** — Create `/login` and `/signup` pages in the frontend
6. **Build scan history API** — `GET /v1/forensics/history/{user_id}` with pagination
7. **Unify branding** — Decide between TrueLens and TruthGuard and apply consistently
8. **Type the API responses** — Replace `any` types in `DetectionDashboard.tsx` with proper TypeScript interfaces

### Low Priority
9. **Fill in documentation** — Populate the empty `docs/*.md` files (PRD, BRD, FRD, TRD, AFD)
10. **GPU support** — Add optional CUDA device selection in `ml_engine.py` for faster inference
11. **Rate limiting** — Add `slowapi` middleware to prevent API abuse on the free tier

---

## 14. Running the Project Locally

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                  # Runs on http://localhost:3000
```

### Docker (Both Services)
```bash
docker-compose up --build
```
Frontend: http://localhost:3000  
Backend API: http://localhost:8000  
OpenAPI Docs: http://localhost:8000/docs

---

*Report generated by Antigravity AI — Full source-level analysis of 12 source files across backend and frontend.*
