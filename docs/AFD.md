graph TD
    %% --- Clients & Frontend ---
    subgraph ClientLayer [Client & Edge Layer]
        User[User Browser]
        CDN[CDN (Cloudflare/AWS CloudFront)<br/>*Serves Next.js Static Assets*]
    end

    %% --- Public Facing Backend ---
    subgraph APILayer [API & Load Balancing Layer]
        LB[Load Balancer (Nginx/AWS ALB)]
        FastAPI[FastAPI Web Server<br/>*Auth, Upload Handling, Job Dispatch*]
    end

    %% --- Primary Datastores & Queues ---
    subgraph DataStorage [Data & Messaging Layer]
        Redis[Redis (Broker/Cache)<br/>*Task Queuing & Job Status*]
        Postgres[(PostgreSQL)<br/>*User Data, Scan History, Audit Logs*]
        S3Ephemeral[AWS S3 / MinIO<br/>*Volatile Media Storage*]
    end

    %% --- Async Computing (GPU Heavy) ---
    subgraph WorkerLayer [AI Detection Workers (Scale Independently)]
        CeleryHub[Celery Worker Pool]
        
        ImageEng[Image Engine<br/>*Diffusion/GAN Artifacts*]
        VideoEng[Video Engine<br/>*Temporal/Biometric Anomaly*]
        AudioEng[Audio Engine<br/>*Spectrogram/Pitch Analysis*]
        TextEng[Text Engine<br/>*Perplexity/Watermark Check*]
    end

    %% --- Compliance & Security Services ---
    subgraph ComplianceLayer [Government Act Compliance (Privacy-by-Design)]
        KMS[Key Management Service<br/>*AES-256 Key Rotation*]
        IAM[IAM / Audit Trail<br/>*Access Logs*]
        Lifecycle[S3 Lifecycle Policy<br/>*Auto-Delete >24 Hours*]
    end

    %% --- Connection Flows ---
    
    %% User/CDN
    User --"GET / (Neon UI)"--> CDN
    User --"POST /v1/analyze (Secure Upload)"--> LB
    
    %% API Interactions
    LB --> FastAPI
    FastAPI --"Authenticate"--> Postgres
    FastAPI --"Save Metadata"--> Postgres
    
    %% Media Storage & Security
    FastAPI --"Encrypt & Write"--> S3Ephemeral
    KMS <-."Fetch Key".-> FastAPI
    
    %% Job Queuing
    FastAPI --"Dispatch Task"--> Redis
    Redis --"Consume Task"--> CeleryHub
    
    %% Worker Execution
    CeleryHub --> ImageEng
    CeleryHub --> VideoEng
    CeleryHub --> AudioEng
    CeleryHub --> TextEng
    
    %% Worker Data Access & Reporting
    S3Ephemeral <-."Read for Analysis".-> CeleryHub
    WorkerLayer --"Write Reasoning Strings"--> Postgres
    WorkerLayer --"Update Status"--> Redis

    %% Compliance Enforcement
    Lifecycle --"Hard Delete"--> S3Ephemeral
    IAM -.-> Postgres
    IAM -.-> FastAPI

    %% --- Styling ---
    classDef client fill:#0d1117,stroke:#8A2BE2,stroke-width:2px,color:#fff;
    classDef api fill:#0d1117,stroke:#00D1FF,stroke-width:2px,color:#fff;
    classDef data fill:#222,stroke:#aaa,stroke-width:1px,color:#fff;
    classDef worker fill:#1a1a1a,stroke:#ff0055,stroke-width:1px,color:#fff;
    classDef compliance fill:#333,stroke:#fff,stroke-width:1px,stroke-dasharray: 5 5,color:#fff;

    class User,CDN client;
    class FastAPI,LB api;
    class Redis,Postgres,S3Ephemeral data;
    class CeleryHub,ImageEng,VideoEng,AudioEng,TextEng worker;
    class KMS,IAM,Lifecycle compliance;

1. File Upload and Job Creation (API Path)
Start: A User Browser requests the frontend from the CDN (matching the dark "Cyberpunk" aesthetic).

Action: The user uploads a video file (e.g., .mp4) via the UI.

Flow: The Load Balancer passes the request to the FastAPI Web Server.

Action (Security): FastAPI uses the KMS to fetch an encryption key. It validates the file type, strips GPS metadata, and uploads the encrypted file to S3 Ephemeral Storage.

Action (Queue): FastAPI records the job metadata (user_id, file_hash) in PostgreSQL and dispatches a "Scan Request" with a unique task_id to Redis.

2. Background Media Processing (Async Worker Path)
Start: A Celery Worker pops the "Scan Request" task from the Redis broker.

Action: The worker determines the file type (Video). It extracts frames and audio in volatile memory (RAM).

Flow (AI Detection): The Video Engine runs rPPG (pulse) and temporal flickering analysis. The Audio Engine analyzes pitch artifacts.

Finish: The individual model results are aggregated into final Probability Scores and human-readable Reasoning Strings.

3. Reporting and Data Sanitization (Results & Compliance Path)
Action: The worker updates the job status in Redis (Status: Complete) and writes the textual findings to PostgreSQL.

Flow (User View): The user browser polls the /status endpoint (via Redis) and then requests the /report endpoint (via PostgreSQL) to display the results on the dashboard.

Compliance (Auto-Delete): The S3 Lifecycle Policy runs. It identifies the video file, which is now older than 24 hours, and performs a hard deletion, enforcing the Privacy Act mandates.