import shutil, os, json
from typing import List
from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

import models, database, auth
from services.recruitment import generate_job_details
from services.ats import extract_text_from_pdf, batch_analyze_resume
from services.communication import draft_email_chain
from services.onboarding import generate_onboarding_chain
from services.meetings import transcribe_audio

models.Base.metadata.create_all(bind=database.engine)
app = FastAPI(title="SmartHR Enterprise 3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TEMPORARY: Allow ALL origins to fix the error immediately
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],  # Allow all headers (Authorization, etc.)
)

# Schemas
class JobCreate(BaseModel): title: str; location: str; experience: str
class CandidateStatus(BaseModel): status: str
class EmailRequest(BaseModel): recipient: str; topic: str; tone: str
class OnboardingRequest(BaseModel): role: str; department: str
class Token(BaseModel): access_token: str; token_type: str

@app.get("/")
def health_check():
    return {"status": "running", "message": "SmartHR AI Backend is Live!"}

# Auth
@app.post("/signup", response_model=Token)
def signup(user: auth.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user: raise HTTPException(400, "Email registered")
    hashed_pw = auth.get_password_hash(user.password)
    new_user = models.User(email=user.email, hashed_password=hashed_pw, full_name=user.full_name, company=user.company)
    db.add(new_user); db.commit(); db.refresh(new_user)
    return {"access_token": auth.create_access_token(data={"sub": new_user.email}), "token_type": "bearer"}

@app.post("/token", response_model=Token)
def login(form_data: auth.OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(400, "Invalid credentials")
    return {"access_token": auth.create_access_token(data={"sub": user.email}), "token_type": "bearer"}

# Dashboard Stats
@app.get("/api/dashboard/stats")
def get_stats(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    jobs = db.query(models.Job).filter(models.Job.recruiter_id == current_user.id).all()
    j_ids = [j.id for j in jobs]
    cands = db.query(models.Candidate).filter(models.Candidate.job_id.in_(j_ids)).count() if j_ids else 0
    short = db.query(models.Candidate).filter(models.Candidate.job_id.in_(j_ids), models.Candidate.status=="Shortlisted").count() if j_ids else 0
    return {"active_jobs": len(jobs), "total_candidates": cands, "shortlisted": short}

# Recruitment
@app.post("/api/jobs/create")
def create_job(job: JobCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    ai = generate_job_details(job.title, job.location, job.experience)
    new_job = models.Job(recruiter_id=current_user.id, title=job.title, location=job.location, skills=ai.get('skills', ''), description=ai.get('description', ''))
    db.add(new_job); db.commit(); db.refresh(new_job)
    return new_job

@app.get("/api/jobs")
def get_jobs(db: Session = Depends(database.get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.Job).filter(models.Job.recruiter_id == cur.id).all()

# ATS
@app.post("/api/ats/upload-bulk")
async def upload_bulk(job_id: int = Form(...), files: List[UploadFile] = File(...), db: Session = Depends(database.get_db), cur: models.User = Depends(auth.get_current_user)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    for file in files:
        temp = f"temp_{file.filename}"
        with open(temp, "wb") as b: shutil.copyfileobj(file.file, b)
        try:
            text = extract_text_from_pdf(temp)
            ai = batch_analyze_resume(text, job.description, job.location)
            cand = models.Candidate(job_id=job.id, name=ai['name'], email=ai['email'], match_score=ai['score'], analysis=json.dumps(ai), status="Applied")
            db.add(cand)
        finally: 
            if os.path.exists(temp): os.remove(temp)
    db.commit()
    return {"status": "ok"}

@app.get("/api/jobs/{job_id}/candidates")
def get_cands(job_id: int, db: Session = Depends(database.get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.Candidate).filter(models.Candidate.job_id == job_id).all()

# 2. Ensure ATS Status Update triggers the right email context
@app.post("/api/candidates/{candidate_id}/status")
def set_status(candidate_id: int, update: CandidateStatus, db: Session = Depends(database.get_db), cur: models.User = Depends(auth.get_current_user)):
    cand = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not cand: raise HTTPException(404, "Candidate not found")
    
    cand.status = update.status
    db.commit()
    
    # Smart Context for Email
    job = db.query(models.Job).filter(models.Job.id == cand.job_id).first()
    
    topic = ""
    tone = "Professional"
    
    if update.status == "Shortlisted":
        topic = f"Congratulations! You have been shortlisted for the {job.title} role. We would like to schedule a screening call."
        tone = "Excited and Welcoming"
    elif update.status == "Rejected":
        topic = f"Update regarding your application for {job.title}. Unfortunately, we will not be proceeding at this time."
        tone = "Empathetic and Professional"
    elif update.status == "Interview":
        topic = f"Invitation to Technical Interview for {job.title}."
        tone = "Formal"
        
    draft = draft_email_chain(cand.name, topic, tone)
    return {"status": cand.status, "email_draft": draft}

# Communication
@app.post("/api/communication/draft-email")
def draft_email_ep(req: EmailRequest, cur: models.User = Depends(auth.get_current_user)):
    return {"email_draft": draft_email_chain(req.recipient, req.topic, req.tone)}

# Onboarding
@app.post("/api/onboarding/checklist")
def onboarding_ep(req: OnboardingRequest, cur: models.User = Depends(auth.get_current_user)):
    return {"checklist": generate_onboarding_chain(req.role, req.department)}

# Meetings
# 1. Update the Meeting Endpoint to handle the file correctly
@app.post("/api/meetings/transcribe")
async def meeting_ep(file: UploadFile = File(...), cur: models.User = Depends(auth.get_current_user)):
    # Save temp file
    temp_filename = f"temp_{file.filename}"
    with open(temp_filename, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        # Pass the FILE PATH, not the string "mock"
        transcript = await transcribe_audio(temp_filename)
    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)
            
    return {"transcript": transcript}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)