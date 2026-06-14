from pydantic import BaseModel

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str = "user"  # default role is "user"

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    
    class Config:
        from_attributes = True

class ATSRequest(BaseModel):
    resume_skills: list[str]
    required_skills: list[str]

class JobDescription(BaseModel):
    required_skills: list[str]