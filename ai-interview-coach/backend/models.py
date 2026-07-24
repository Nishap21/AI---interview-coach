from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
import datetime
import uuid
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: f"usr_{uuid.uuid4().hex[:12]}")
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    target_role = Column(String, default="Software Engineer")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    interviews = relationship("Interview", back_populates="user")

class Interview(Base):
    __tablename__ = "interviews"

    id = Column(String, primary_key=True, default=lambda: f"int_{uuid.uuid4().hex[:12]}")
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    role = Column(String, nullable=False)
    experience_level = Column(String, nullable=False)
    difficulty = Column(String, nullable=False)
    question_count = Column(Integer, nullable=False)
    status = Column(String, default="in_progress")
    duration_seconds = Column(Integer, default=0)
    overall_score = Column(Integer, nullable=True)
    communication_score = Column(Integer, nullable=True)
    technical_score = Column(Integer, nullable=True)
    feedback_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="interviews")
    questions = relationship("InterviewQuestion", back_populates="interview")

class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(String, primary_key=True, default=lambda: f"q_{uuid.uuid4().hex[:12]}")
    interview_id = Column(String, ForeignKey("interviews.id"), nullable=False)
    question_index = Column(Integer, nullable=False)
    category = Column(String, nullable=False)
    question_text = Column(Text, nullable=False)
    sample_answer = Column(Text, nullable=True)
    code_starter = Column(Text, nullable=True)
    user_answer = Column(Text, nullable=True)
    time_spent_seconds = Column(Integer, default=0)
    question_score = Column(Integer, nullable=True)
    question_feedback = Column(Text, nullable=True)

    interview = relationship("Interview", back_populates="questions")
