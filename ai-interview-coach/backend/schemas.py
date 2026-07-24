from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any
import datetime

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    target_role: Optional[str] = "Software Engineer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    target_role: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class InterviewSetup(BaseModel):
    role: str
    experience_level: str
    difficulty: str
    question_count: int

class QuestionOut(BaseModel):
    id: str
    question_index: int
    category: str
    question_text: str
    sample_answer: Optional[str] = None
    code_starter: Optional[str] = None

    class Config:
        from_attributes = True

class InterviewResponse(BaseModel):
    interview_id: str
    role: str
    experience_level: str
    difficulty: str
    question_count: int
    questions: List[QuestionOut]

class AnswerSubmissionItem(BaseModel):
    question_id: str
    user_answer: str
    time_spent_seconds: int

class SubmitAnswersPayload(BaseModel):
    interview_id: str
    duration_seconds: int
    answers: List[AnswerSubmissionItem]

class InterviewHistoryOut(BaseModel):
    id: str
    role: str
    experience_level: str
    difficulty: str
    question_count: int
    status: str
    overall_score: Optional[int] = None
    communication_score: Optional[int] = None
    technical_score: Optional[int] = None
    created_at: datetime.datetime
    completed_at: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True
