from fastapi import FastAPI, UploadFile, File, Request
from database.db import engine, Base
from models.user import User

from sqlalchemy.orm import Session
from fastapi import Depends
from database.deps import get_db
from models.schemas import UserCreate, UserLogin, ATSRequest, JobDescription, UserResponse

from resume_parser import extract_text_from_pdf, extract_skills, recommend_roles, learning_path
from ats_engine import calculate_ats_score, get_candidate_rank
from auth import create_access_token, get_current_user, require_admin, require_user, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta
import os

from fastapi.middleware.cors import CORSMiddleware
latest_report = {}
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {
        "project": "NextHire Analytics",
        "status": "Running"
    }

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):

    global latest_report

    file_path = file.filename

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    text = extract_text_from_pdf(file_path)

    skills = extract_skills(text)

    roles = recommend_roles(skills)

    roadmap = learning_path(roles)

    required_skills = [
        "Python",
        "SQL",
        "Machine Learning",
        "AWS",
        "Docker"
    ]

    score = calculate_ats_score(
        skills,
        required_skills
    )

    rank = get_candidate_rank(score)

    missing_skills = list(
        set(required_skills) - set(skills)
    )

    latest_report = {
        "candidate": os.path.splitext(file.filename)[0],
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "skills": skills,
        "missing_skills": missing_skills,
        "recommended_roles": roles,
        "learning_path": roadmap
    }

    return latest_report
    



@app.get("/ats-score")
def ats_score():

    resume_skills = [
        "Python",
        "Machine Learning",
        "SQL"
    ]

    required_skills = [
        "Python",
        "Machine Learning",
        "SQL",
        "AWS",
        "Docker"
    ]

    score = calculate_ats_score(
        resume_skills,
        required_skills
    )

    return {
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "ats_score": score
    }

@app.get("/candidate-report")
def candidate_report():

    global latest_report

    if not latest_report:
        return {
            "candidate": "No Resume Uploaded",
            "ats_score": 0,
            "job_match": 0,
            "rank": "N/A",
            "skills": [],
            "missing_skills": [],
            "recommended_roles": [],
            "learning_path": []
        }

    return latest_report

@app.post("/register")
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        return {
            "error": "Email already registered",
            "status": "failed"
        }

    new_user = User(
        name=user.name,
        email=user.email,
        password=user.password,
        role=user.role
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.id}, 
        expires_delta=access_token_expires
    )

    return {
        "message": "User Registered Successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role,
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.post("/login")
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not existing_user:
        return {
            "error": "User Not Found",
            "status": "failed"
        }

    if existing_user.password != user.password:
        return {
            "error": "Invalid Password",
            "status": "failed"
        }

    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": existing_user.id}, 
        expires_delta=access_token_expires
    )

    return {
        "message": "Login Successful",
        "user_id": existing_user.id,
        "name": existing_user.name,
        "email": existing_user.email,
        "role": existing_user.role,
        "access_token": access_token,
        "token_type": "bearer",
        "status": "success"
    }

@app.post("/analyze")
def analyze_resume(data: ATSRequest):

    score = calculate_ats_score(
        data.resume_skills,
        data.required_skills
        
    )
    
    rank = get_candidate_rank(score)
    

    missing_skills = list(
        set(data.required_skills)
        - set(data.resume_skills)
    )

    return {
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "missing_skills": missing_skills
    }

@app.get("/test-parser")
def test_parser():

    return {
        "message": "Resume Parser Ready"
    }

@app.post("/job-match")
def job_match(data: ATSRequest):

    score = calculate_ats_score(
        data.resume_skills,
        data.required_skills
    )

    missing_skills = list(
        set(data.required_skills)
        - set(data.resume_skills)
    )

    return {
        "job_match_percentage": score,
        "missing_skills": missing_skills
    }

# ═══ PROTECTED ENDPOINTS ═══

@app.post("/protected/upload-resume")
@app.post("/protected/upload-resume")
async def protected_upload_resume(
    request: Request,
    file: UploadFile = File(...),
):
    """Protected endpoint - requires user authentication"""
    global latest_report

    file_path = file.filename

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    text = extract_text_from_pdf(file_path)
    skills = extract_skills(text)
    roles = recommend_roles(skills)
    roadmap = learning_path(roles)

    required_skills = ["Python", "SQL", "Machine Learning", "AWS", "Docker"]
    score = calculate_ats_score(skills, required_skills)
    rank = get_candidate_rank(score)
    missing_skills = list(set(required_skills) - set(skills))

    current_user = require_user(request)
    latest_report = {
        "candidate": os.path.splitext(file.filename)[0],
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "skills": skills,
        "missing_skills": missing_skills,
        "recommended_roles": roles,
        "learning_path": roadmap,
        "uploaded_by": current_user.name,
        "user_id": current_user.id
    }

    return latest_report

@app.get("/me")
def get_current_user_info(request: Request):
    """Get current authenticated user info"""
    current_user = get_current_user(request)
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }

@app.get("/admin/users")
def get_all_users(request: Request, db: Session = Depends(get_db)):
    """Admin only - Get all users"""
    admin_user = require_admin(request)
    users = db.query(User).all()
    return {
        "total_users": len(users),
        "users": [
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "role": u.role
            }
            for u in users
        ]
    }

@app.post("/admin/make-admin")
def make_user_admin(user_id: int, request: Request, db: Session = Depends(get_db)):
    """Admin only - Promote user to admin"""
    admin_user = require_admin(request)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return {"error": "User not found"}
    
    user.role = "admin"
    db.commit()
    return {
        "message": f"User {user.name} is now admin",
        "user": {
            "id": user.id,
            "name": user.name,
            "role": user.role
        }
    }

@app.get("/admin/dashboard")
def admin_dashboard(request: Request, db: Session = Depends(get_db)):
    """Admin only - Dashboard with statistics"""
    admin_user = require_admin(request)
    total_users = db.query(User).count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_users_count = db.query(User).filter(User.role == "user").count()
    
    return {
        "message": "Admin Dashboard",
        "stats": {
            "total_users": total_users,
            "total_admins": total_admins,
            "total_regular_users": total_users_count,
            "latest_report": latest_report
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)