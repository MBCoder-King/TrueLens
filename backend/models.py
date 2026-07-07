from sqlalchemy import Column, String, Integer, DateTime, Float
from database import Base
import datetime
import uuid

class User(Base):
    __tablename__ = "users"

    uuid = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String, nullable=True)
    photo_url = Column(String, nullable=True)
    auth_provider = Column(String, default="local")
    tier = Column(String, default="free")

class AnalysisJob(Base):
    __tablename__ = "analysis_jobs"

    job_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    user_id = Column(String, index=True, nullable=True) # Temporarily nullable for anon scans
    status = Column(String, default="pending") # pending, processing, completed, error
    media_type = Column(String)
    global_score = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ForensicLog(Base):
    __tablename__ = "forensic_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String, index=True)
    technical_findings_json = Column(String) # Stored as JSON string
    model_version = Column(String, default="v1.0.0-cyberpunk")
