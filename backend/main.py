import asyncio
import json
import uuid
import os
import shutil
from typing import List

from fastapi import FastAPI, UploadFile, File, Depends, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
from database import engine, get_db

# Make sure we don't block the startup heavily by delaying the ML import slightly
# but we need it ready for background tasks.
from ml_engine import analyze_media

# Create DB Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Forensics Platform API (Real ML Models)", version="2.0.0-cyberpunk")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# === REAL ML Worker Task ===
async def real_forensic_analysis_task(job_id: str, file_path: str, media_type: str, db: Session):
    """
    Executes actual heavy CPU ML inference (Vision Transformer / RoBERTa).
    """
    try:
        # 1. Update status
        job = db.query(models.AnalysisJob).filter(models.AnalysisJob.job_id == job_id).first()
        if not job:
            return

        # 2. RUN REAL ML INFERENCE
        print(f"[{job_id}] Beginning ML Pipeline Inference on {media_type} using file {file_path}...")
        ml_result = analyze_media(file_path, media_type)

        # 3. Save Results
        job.global_score = ml_result.get("global_score", 0.0)
        job.status = ml_result.get("status", "completed")
        db.commit()

        # 4. Generate the detailed Explainable AI report based on model findings
        log = models.ForensicLog(
            job_id=job_id,
            technical_findings_json=json.dumps(ml_result.get("findings", []))
        )
        db.add(log)
        db.commit()

    except Exception as e:
        print(f"Error in background task for {job_id}: {e}")
        db.rollback()
    
    finally:
        # Cleanup temp file
        if os.path.exists(file_path):
            os.remove(file_path)


# === API Endpoints ===

@app.post("/v1/forensics/analyze")
async def analyze_media_route(
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    """
    Saves uploaded file and triggers real PyTorch analysis.
    """
    # Create DB Tracking Entry
    new_job = models.AnalysisJob(
        media_type=file.content_type,
        status="processing"
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    # Save physical file to disk safely
    file_path = os.path.join(UPLOAD_DIR, f"{new_job.job_id}_{file.filename}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Spawn real pipeline job
    background_tasks.add_task(real_forensic_analysis_task, new_job.job_id, file_path, file.content_type, db)

    return {"message": "ML Analysis queued", "task_id": new_job.job_id}


@app.get("/v1/forensics/status/{task_id}")
async def get_status(task_id: str, db: Session = Depends(get_db)):
    job = db.query(models.AnalysisJob).filter(models.AnalysisJob.job_id == task_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Task not found")
        
    return {"task_id": task_id, "status": job.status, "score": job.global_score}


@app.get("/v1/forensics/report/{task_id}")
async def get_report(task_id: str, db: Session = Depends(get_db)):
    job = db.query(models.AnalysisJob).filter(models.AnalysisJob.job_id == task_id).first()
    if not job or job.status != "completed":
        raise HTTPException(status_code=404, detail="Report not generated or job running")
        
    log = db.query(models.ForensicLog).filter(models.ForensicLog.job_id == task_id).first()
    
    findings = []
    if log and log.technical_findings_json:
        findings = json.loads(log.technical_findings_json)

    return {
        "job_id": job.job_id,
        "media_type": job.media_type,
        "global_score": job.global_score,
        "findings": findings
    }

# === AUTH & PROFILES ===

from pydantic import BaseModel
import bcrypt

class UserCreate(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserUpdate(BaseModel):
    name: str = None
    photo_url: str = None

@app.post("/v1/auth/signup")
async def signup(user_data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    new_user = models.User(
        email=user_data.email,
        password_hash=hashed,
        name=user_data.name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "user_id": new_user.uuid,
        "email": new_user.email,
        "name": new_user.name
    }

@app.post("/v1/auth/login")
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if not user or not bcrypt.checkpw(user_data.password.encode('utf-8'), user.password_hash.encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    return {
        "user_id": user.uuid,
        "email": user.email,
        "name": user.name,
        "photo_url": user.photo_url
    }

@app.get("/v1/users/profile/{user_id}")
async def get_profile(user_id: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.uuid == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return {
        "user_id": user.uuid,
        "email": user.email,
        "name": user.name,
        "photo_url": user.photo_url,
        "tier": user.tier
    }

@app.put("/v1/users/profile/{user_id}")
async def update_profile(user_id: str, profile_data: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.uuid == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if profile_data.name is not None:
        user.name = profile_data.name
    if profile_data.photo_url is not None:
        user.photo_url = profile_data.photo_url
        
    db.commit()
    db.refresh(user)
    
    return {
        "user_id": user.uuid,
        "email": user.email,
        "name": user.name,
        "photo_url": user.photo_url,
        "tier": user.tier
    }
