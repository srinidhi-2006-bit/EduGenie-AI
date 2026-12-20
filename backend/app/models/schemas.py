from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


class QuizRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    difficulty: str = "medium"
    num_questions: int = Field(5, ge=1, le=25)


class QuizSubmitRequest(BaseModel):
    quiz_id: str
    answers: List[int]


class InterviewRequest(BaseModel):
    role: str = Field(..., min_length=1)
    category: str = "technical"
    num_questions: int = Field(6, ge=1, le=25)


class MindMapRequest(BaseModel):
    topic: str = Field(..., min_length=1)


class PlannerRequest(BaseModel):
    subject: str = Field(..., min_length=1)
    exam_date: Optional[str] = ""
    hours_per_day: int = Field(3, ge=1, le=12)
    current_level: str = "Beginner"


class VoiceAskRequest(BaseModel):
    transcript: str = Field(..., min_length=1)