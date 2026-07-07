1. System Architecture
The backend will utilize a Distributed Micro-Worker Architecture to handle CPU/GPU-intensive media analysis without degrading API performance.

API Layer: FastAPI (Python 3.12+) for high-speed asynchronous request handling.

Task Orchestration: Celery with a Redis message broker to manage background processing.

Compute Workers: Isolated Docker containers (GPU-enabled) running PyTorch/TensorFlow models.

Storage (Ephemeral): AWS S3 with Lifecycle Policies or MinIO for local development.

2. Core Functional Modules
2.1 Media Ingestion & Pre-processing
File Validation: Strict MIME-type checking (e.g., ensuring a .jpg is not a renamed .exe).

Decomposition: * Video: Automated frame extraction (1 frame per second) using FFmpeg.

Audio: Conversion to 16kHz mono-channel .wav for consistent spectrogram analysis.

Documents: OCR (Optical Character Recognition) via Tesseract for image-based PDFs.

2.2 Forensic Analysis Engines (The "Detectors")
Image Engine: Frequency Domain Analysis (looking for high-frequency noise patterns typical of Stable Diffusion).

Video Engine: rPPG (Remote Photoplethysmography) to detect pulse-driven blood flow in faces (missing in deepfakes).

Audio Engine: LFCC (Linear Frequency Cepstral Coefficients) to detect synthetic vocoder "glitches."

Text Engine: LLM-signature detection (identifying repetitive token probability patterns).

2.3 The "Explainable AI" (XAI) Logic
Confidence Aggregator: A weighted algorithm that combines scores from multiple sub-models.

Reasoning Generator: Maps technical anomalies to human-readable strings stored in a reasoning_manifest.json.

Example: If "Temporal Flicker > 0.8" → Output: "Unnatural frame-to-frame lighting transitions detected."

Table,Key Fields,Retention Policy
Users,"uuid, email_hash, auth_provider, tier",Permanent until account deletion.
Analysis_Jobs,"job_id, user_id, status, media_type, global_score",1 Year (Per 2026 IT Rules).
Forensic_Logs,"job_id, technical_findings_json, model_version",1 Year.
Media_Storage,"file_path, expiry_timestamp",24 Hours (Hard Delete).

4. Government & Privacy Compliance (2026 Standards)
4.1 Digital Personal Data Protection (DPDP) Act Compliance
Data Fiduciary Role: The backend acts as a Data Fiduciary. All processing must have a "Valid Consent" flag in the user session.

Data Minimization: No biometric "templates" (mathematical maps of faces) are to be saved. Only the result of the scan is stored.

Encryption: * In-Transit: TLS 1.3 only.

At-Rest: AES-256 with AWS KMS or HashiCorp Vault key rotation.

4.2 2026 IT Rules & Deepfake Mandates
Traceability: The backend must append a "Digital Provenance" metadata tag to any report generated, identifying the detection system version.

Takedown API: Pre-built endpoint for Law Enforcement Agencies (LEA) to request data related to specific job_ids within the statutory 3-hour window.

Audit Trail: Immutable logs of every analysis performed, including the hash (SHA-256) of the file scanned.

5. Non-Functional Requirements
Scalability: Auto-scaling worker groups based on the Redis queue length.

Resilience: Circuit breakers to prevent the system from crashing if one ML model (e.g., the Video Engine) times out.

Isolation: Each file is processed in a "Stateless" container; once the job finishes, the container environment is wiped.

6. API Endpoint Specifications (Samples)
POST /v1/forensics/analyze: Accepts file, returns task_id.

GET /v1/forensics/status/{task_id}: Returns progress (0-100%).

GET /v1/forensics/report/{task_id}: Returns the probability score and a list of textual reasons.

POST /v1/user/purge: Triggers immediate deletion of all user-related data (Right to be Forgotten).