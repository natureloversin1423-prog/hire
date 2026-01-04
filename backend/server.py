from fastapi import FastAPI, APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import asyncio
from pypdf import PdfReader
from docx import Document as DocxDocument
import io
from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# LLM Client
EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")


# Models
class CandidateBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    full_name: str
    email: str
    phone: str
    skills: str
    experience_years: int
    education: str

class Candidate(CandidateBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    resume_text: Optional[str] = None
    resume_analysis: Optional[Dict[str, Any]] = None
    test_score: Optional[float] = None
    interview_score: Optional[float] = None
    final_status: str = "pending"  # pending, shortlisted, rejected, hold
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ResumeAnalysis(BaseModel):
    candidate_id: str
    parsed_text: str
    skill_match_score: float
    experience_score: float
    education_score: float
    overall_score: float
    recommendation: str  # shortlisted, rejected, hold
    reasoning: str

class TestQuestion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    type: str  # mcq, coding, aptitude
    options: Optional[List[str]] = None
    correct_answer: str
    difficulty: str  # easy, medium, hard

class TestSubmission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    candidate_id: str
    answers: Dict[str, str]
    score: float
    total_questions: int
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class InterviewQuestion(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    category: str  # technical, behavioral, situational

class InterviewResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    candidate_id: str
    question_id: str
    question: str
    answer: str
    ai_analysis: Optional[Dict[str, Any]] = None
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FinalScore(BaseModel):
    model_config = ConfigDict(extra="ignore")
    candidate_id: str
    technical_score: float
    communication_score: float
    resume_match_percentage: float
    overall_score: float
    decision: str  # selected, rejected
    feedback: str


# Helper Functions
async def extract_text_from_pdf(file_content: bytes) -> str:
    try:
        pdf_file = io.BytesIO(file_content)
        reader = PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        logging.error(f"Error extracting PDF text: {e}")
        return ""

async def extract_text_from_docx(file_content: bytes) -> str:
    try:
        docx_file = io.BytesIO(file_content)
        doc = DocxDocument(docx_file)
        text = "\n".join([para.text for para in doc.paragraphs])
        return text
    except Exception as e:
        logging.error(f"Error extracting DOCX text: {e}")
        return ""

async def analyze_resume_with_ai(resume_text: str, candidate_data: dict) -> dict:
    try:
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"resume_analysis_{uuid.uuid4()}",
            system_message="You are an expert HR AI analyzing candidate resumes. Provide structured analysis."
        ).with_model("openai", "gpt-4o")
        
        prompt = f"""
Analyze this candidate's resume and profile:

Candidate Info:
- Name: {candidate_data.get('full_name')}
- Skills: {candidate_data.get('skills')}
- Experience: {candidate_data.get('experience_years')} years
- Education: {candidate_data.get('education')}

Resume Text:
{resume_text}

Provide analysis in JSON format with these fields:
- skill_match_score (0-100): How well skills match job requirements
- experience_score (0-100): Quality of experience
- education_score (0-100): Education relevance
- overall_score (0-100): Combined score
- recommendation: One of [shortlisted, rejected, hold]
- reasoning: Brief explanation (2-3 sentences)

Respond only with valid JSON.
"""
        
        response = await chat.send_message(UserMessage(text=prompt))
        
        # Parse AI response
        import json
        analysis = json.loads(response)
        return analysis
    except Exception as e:
        logging.error(f"Error in AI resume analysis: {e}")
        # Return default analysis
        return {
            "skill_match_score": 50.0,
            "experience_score": 50.0,
            "education_score": 50.0,
            "overall_score": 50.0,
            "recommendation": "hold",
            "reasoning": "AI analysis unavailable, manual review recommended."
        }

async def analyze_interview_response(question: str, answer: str) -> dict:
    try:
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"interview_analysis_{uuid.uuid4()}",
            system_message="You are an expert interviewer analyzing candidate responses."
        ).with_model("openai", "gpt-4o")
        
        prompt = f"""
Analyze this interview response:

Question: {question}

Candidate Answer: {answer}

Provide analysis in JSON format:
- clarity_score (0-100): How clear and structured the answer is
- relevance_score (0-100): How relevant to the question
- depth_score (0-100): Depth of knowledge shown
- communication_score (0-100): Overall communication quality
- feedback: Brief feedback (2-3 sentences)

Respond only with valid JSON.
"""
        
        response = await chat.send_message(UserMessage(text=prompt))
        import json
        return json.loads(response)
    except Exception as e:
        logging.error(f"Error in AI interview analysis: {e}")
        return {
            "clarity_score": 70.0,
            "relevance_score": 70.0,
            "depth_score": 70.0,
            "communication_score": 70.0,
            "feedback": "Analysis unavailable."
        }


# API Routes
@api_router.get("/")
async def root():
    return {"message": "IntelliSelect API - AI Recruitment System"}


@api_router.post("/candidates/register")
async def register_candidate(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    skills: str = Form(...),
    experience_years: int = Form(...),
    education: str = Form(...),
    resume: UploadFile = File(...)
):
    try:
        # Read resume file
        file_content = await resume.read()
        
        # Extract text based on file type
        resume_text = ""
        if resume.filename.lower().endswith('.pdf'):
            resume_text = await extract_text_from_pdf(file_content)
        elif resume.filename.lower().endswith(('.doc', '.docx')):
            resume_text = await extract_text_from_docx(file_content)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF or DOC/DOCX.")
        
        # Create candidate object
        candidate_data = {
            "full_name": full_name,
            "email": email,
            "phone": phone,
            "skills": skills,
            "experience_years": experience_years,
            "education": education
        }
        
        # Analyze resume with AI
        analysis = await analyze_resume_with_ai(resume_text, candidate_data)
        
        candidate = Candidate(
            **candidate_data,
            resume_text=resume_text,
            resume_analysis=analysis,
            final_status=analysis.get('recommendation', 'hold')
        )
        
        # Save to database
        doc = candidate.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.candidates.insert_one(doc)
        
        return JSONResponse(content={
            "success": True,
            "candidate_id": candidate.id,
            "status": candidate.final_status,
            "analysis": analysis
        })
    
    except Exception as e:
        logging.error(f"Error registering candidate: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/test-questions")
async def get_test_questions():
    # Check if questions already exist
    existing_count = await db.test_questions.count_documents({})
    
    if existing_count == 0:
        # Seed initial questions
        questions = [
            {
                "id": str(uuid.uuid4()),
                "question": "What is the time complexity of binary search?",
                "type": "mcq",
                "options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
                "correct_answer": "O(log n)",
                "difficulty": "medium"
            },
            {
                "id": str(uuid.uuid4()),
                "question": "Which data structure uses LIFO principle?",
                "type": "mcq",
                "options": ["Queue", "Stack", "Array", "Tree"],
                "correct_answer": "Stack",
                "difficulty": "easy"
            },
            {
                "id": str(uuid.uuid4()),
                "question": "What does REST stand for in API design?",
                "type": "mcq",
                "options": [
                    "Remote Execution State Transfer",
                    "Representational State Transfer",
                    "Resource Execution System Technology",
                    "Remote Service Transfer"
                ],
                "correct_answer": "Representational State Transfer",
                "difficulty": "easy"
            },
            {
                "id": str(uuid.uuid4()),
                "question": "In OOP, what is polymorphism?",
                "type": "mcq",
                "options": [
                    "Using multiple inheritance",
                    "Creating multiple objects",
                    "Ability to take multiple forms",
                    "Multiple functions with same name"
                ],
                "correct_answer": "Ability to take multiple forms",
                "difficulty": "medium"
            },
            {
                "id": str(uuid.uuid4()),
                "question": "What is the purpose of a primary key in a database?",
                "type": "mcq",
                "options": [
                    "To encrypt data",
                    "To uniquely identify records",
                    "To sort data",
                    "To backup data"
                ],
                "correct_answer": "To uniquely identify records",
                "difficulty": "easy"
            }
        ]
        await db.test_questions.insert_many(questions)
    
    # Fetch and return questions (without correct answers)
    questions = await db.test_questions.find({}, {"_id": 0, "correct_answer": 0}).to_list(100)
    return JSONResponse(content={"questions": questions})


@api_router.post("/test-submissions")
async def submit_test(submission: TestSubmission):
    try:
        # Get all questions with correct answers
        questions = await db.test_questions.find({}, {"_id": 0}).to_list(100)
        
        # Calculate score
        correct = 0
        total = len(questions)
        
        for q in questions:
            if submission.answers.get(q['id']) == q['correct_answer']:
                correct += 1
        
        score = (correct / total) * 100 if total > 0 else 0
        
        # Update submission with calculated score
        submission.score = score
        submission.total_questions = total
        
        # Save submission
        doc = submission.model_dump()
        doc['submitted_at'] = doc['submitted_at'].isoformat()
        await db.test_submissions.insert_one(doc)
        
        # Update candidate test score
        await db.candidates.update_one(
            {"id": submission.candidate_id},
            {"$set": {"test_score": score}}
        )
        
        return JSONResponse(content={
            "success": True,
            "score": score,
            "correct": correct,
            "total": total
        })
    
    except Exception as e:
        logging.error(f"Error submitting test: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/interview-questions")
async def get_interview_questions():
    questions = [
        {
            "id": str(uuid.uuid4()),
            "question": "Tell me about a challenging project you worked on. How did you overcome the obstacles?",
            "category": "behavioral"
        },
        {
            "id": str(uuid.uuid4()),
            "question": "Explain the difference between authentication and authorization.",
            "category": "technical"
        },
        {
            "id": str(uuid.uuid4()),
            "question": "How would you handle a situation where a team member is not meeting deadlines?",
            "category": "situational"
        },
        {
            "id": str(uuid.uuid4()),
            "question": "Describe your experience with database design. What normalization techniques do you use?",
            "category": "technical"
        },
        {
            "id": str(uuid.uuid4()),
            "question": "What motivates you in your work, and how do you stay productive?",
            "category": "behavioral"
        }
    ]
    
    return JSONResponse(content={"questions": questions})


@api_router.post("/interview-responses")
async def submit_interview_response(response: InterviewResponse):
    try:
        # Analyze response with AI
        analysis = await analyze_interview_response(response.question, response.answer)
        response.ai_analysis = analysis
        
        # Save response
        doc = response.model_dump()
        doc['submitted_at'] = doc['submitted_at'].isoformat()
        await db.interview_responses.insert_one(doc)
        
        # Calculate average interview score for this candidate
        all_responses = await db.interview_responses.find(
            {"candidate_id": response.candidate_id},
            {"_id": 0}
        ).to_list(100)
        
        if all_responses:
            avg_communication = sum(
                r.get('ai_analysis', {}).get('communication_score', 0) 
                for r in all_responses
            ) / len(all_responses)
            
            # Update candidate interview score
            await db.candidates.update_one(
                {"id": response.candidate_id},
                {"$set": {"interview_score": avg_communication}}
            )
        
        return JSONResponse(content={
            "success": True,
            "analysis": analysis
        })
    
    except Exception as e:
        logging.error(f"Error submitting interview response: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/candidates")
async def get_all_candidates():
    try:
        candidates = await db.candidates.find({}, {"_id": 0}).to_list(1000)
        return JSONResponse(content={"candidates": candidates})
    except Exception as e:
        logging.error(f"Error fetching candidates: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/candidates/{candidate_id}")
async def get_candidate_details(candidate_id: str):
    try:
        candidate = await db.candidates.find_one({"id": candidate_id}, {"_id": 0})
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Get test submission
        test_sub = await db.test_submissions.find_one(
            {"candidate_id": candidate_id},
            {"_id": 0}
        )
        
        # Get interview responses
        interview_responses = await db.interview_responses.find(
            {"candidate_id": candidate_id},
            {"_id": 0}
        ).to_list(100)
        
        return JSONResponse(content={
            "candidate": candidate,
            "test_submission": test_sub,
            "interview_responses": interview_responses
        })
    
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching candidate details: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/candidates/{candidate_id}/final-score")
async def get_final_score(candidate_id: str):
    try:
        candidate = await db.candidates.find_one({"id": candidate_id}, {"_id": 0})
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Calculate final score
        resume_score = candidate.get('resume_analysis', {}).get('overall_score', 0)
        test_score = candidate.get('test_score', 0)
        interview_score = candidate.get('interview_score', 0)
        
        # Weighted average: Resume 30%, Test 30%, Interview 40%
        overall_score = (resume_score * 0.3) + (test_score * 0.3) + (interview_score * 0.4)
        
        decision = "selected" if overall_score >= 70 else "rejected"
        
        feedback = f"""Candidate demonstrated {"strong" if overall_score >= 70 else "moderate"} performance across all evaluation stages. 
        Resume analysis shows {"excellent" if resume_score >= 70 else "good"} match with job requirements. 
        Technical assessment score was {"above average" if test_score >= 70 else "below expectations"}. 
        Interview responses indicate {"strong" if interview_score >= 70 else "developing"} communication skills."""
        
        final_score = {
            "candidate_id": candidate_id,
            "technical_score": test_score,
            "communication_score": interview_score,
            "resume_match_percentage": resume_score,
            "overall_score": round(overall_score, 2),
            "decision": decision,
            "feedback": feedback
        }
        
        return JSONResponse(content=final_score)
    
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error calculating final score: {e}")
        raise HTTPException(status_code=500, detail=str(e))


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
