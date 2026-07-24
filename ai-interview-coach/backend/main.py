"""
AI Interview Coach - FastAPI Backend
Provides REST APIs for User Auth, Interview Generation, Submission, and Feedback History.
"""

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os

from backend.database import engine, Base, get_db
import backend.models as models
import backend.schemas as schemas
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user
from backend.ai_service import generate_interview_questions, evaluate_interview_answers

# Create tables in SQLite
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Interview Coach API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "AI Interview Coach FastAPI Backend"}

@app.post("/api/register", response_model=schemas.TokenResponse)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed = get_password_hash(user_data.password)
    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed,
        target_role=user_data.target_role or "Software Engineer"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = create_access_token({"sub": new_user.id, "email": new_user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": schemas.UserOut.from_orm(new_user)
    }

@app.post("/api/login", response_model=schemas.TokenResponse)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": user.id, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": schemas.UserOut.from_orm(user)
    }

@app.get("/api/auth/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.post("/api/interviews/start", response_model=schemas.InterviewResponse)
async def start_interview(setup: schemas.InterviewSetup, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    questions_data = await generate_interview_questions(
        role=setup.role,
        experience=setup.experience_level,
        difficulty=setup.difficulty,
        question_count=setup.question_count
    )
    
    new_interview = models.Interview(
        user_id=current_user.id,
        role=setup.role,
        experience_level=setup.experience_level,
        difficulty=setup.difficulty,
        question_count=setup.question_count,
        status="in_progress"
    )
    db.add(new_interview)
    db.commit()
    db.refresh(new_interview)
    
    question_objs = []
    for idx, q in enumerate(questions_data):
        q_obj = models.InterviewQuestion(
            interview_id=new_interview.id,
            question_index=idx + 1,
            category=q.get("category", "Technical"),
            question_text=q.get("question_text", ""),
            sample_answer=q.get("sample_answer", ""),
            code_starter=q.get("code_starter", "")
        )
        db.add(q_obj)
        question_objs.append(q_obj)
        
    db.commit()
    
    return {
        "interview_id": new_interview.id,
        "role": new_interview.role,
        "experience_level": new_interview.experience_level,
        "difficulty": new_interview.difficulty,
        "question_count": new_interview.question_count,
        "questions": question_objs
    }

@app.get("/api/interviews/history", response_model=List[schemas.InterviewHistoryOut])
def get_interview_history(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    interviews = db.query(models.Interview).filter(models.Interview.user_id == current_user.id).order_by(models.Interview.created_at.desc()).all()
    return interviews

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
