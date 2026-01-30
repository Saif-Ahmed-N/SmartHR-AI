import json
import re
import pdfplumber
from langchain_core.prompts import PromptTemplate
from services.ai_engine import get_llm

def extract_text_from_pdf(file_path):
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages: text += page.extract_text() or ""
    except Exception as e: print(f"[ERROR] PDF Read: {e}")
    return text

def clean_json(content):
    content = re.sub(r'```json\s*|\s*```', '', content).strip()
    match = re.search(r'\{.*\}', content, re.DOTALL)
    if match: 
        try: return json.loads(match.group(0))
        except: pass
    return None

def batch_analyze_resume(resume_text, job_description, job_location):
    llm = get_llm(temperature=0.1)
    
    # Regex Fallback
    lines = [l.strip() for l in resume_text.split('\n') if l.strip()]
    fallback_name = lines[0] if lines else "Candidate"
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', resume_text)
    fallback_email = email_match.group(0) if email_match else "No Email"

    template = """
    Analyze resume for **Infinitetechai**.
    JOB: {job_description}
    RESUME: {resume_text}
    
    OUTPUT JSON ONLY:
    {{
        "name": "Name",
        "email": "email@example.com",
        "score": 85,
        "analysis": "**Verdict:** ..."
    }}
    """
    prompt = PromptTemplate(template=template, input_variables=["resume_text", "job_description"])
    chain = prompt | llm
    
    try:
        res = chain.invoke({"resume_text": resume_text[:10000], "job_description": job_description[:3000]})
        data = clean_json(res.content)
        if not data: raise Exception("Parse Fail")
        
        if "name" not in data or "Unknown" in data["name"]: data["name"] = fallback_name
        if "email" not in data or "No Email" in data["email"]: data["email"] = fallback_email
        return data
    except Exception as e:
        print(f"[ERROR] ATS AI: {e}")
        return {"name": fallback_name, "email": fallback_email, "score": 0, "analysis": "AI Analysis Failed."}