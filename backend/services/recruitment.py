import json
import re
from langchain_core.prompts import PromptTemplate
from services.ai_engine import get_llm

def clean_json(content):
    # Remove Markdown and find the first JSON object
    content = re.sub(r'```json\s*|\s*```', '', content).strip()
    match = re.search(r'\{.*\}', content, re.DOTALL)
    if match: content = match.group(0)
    try: return json.loads(content)
    except: return None

def generate_job_details(role, location, experience):
    print(f"[INFO] Generating JD for: {role}")
    llm = get_llm(temperature=0.7)
    
    template = """
    You are the Head of Talent at **Infinitetechai**.
    Write a Premium Job Description.
    
    Role: {role}
    Location: {location}
    Experience: {experience}
    
    ### SECTIONS (Markdown):
    1. **About the Role**: Professional hook.
    2. **Key Responsibilities**: Detailed bullets.
    3. **Technical Arsenal**: Specific tech stack.
    4. **What We Offer**: Benefits.
    
    ### OUTPUT JSON ONLY:
    {{
        "skills": "Skill1, Skill2, Skill3...",
        "description": "# Job Title\\n\\n## About..."
    }}
    """
    prompt = PromptTemplate(template=template, input_variables=["role", "location", "experience"])
    chain = prompt | llm
    
    try:
        res = chain.invoke({"role": role, "location": location, "experience": experience})
        data = clean_json(res.content)
        if not data: raise Exception("Parsing Failed")
        return data
    except Exception as e:
        print(f"[ERROR] Recruitment AI: {e}")
        return {
            "skills": "Manual Entry Required",
            "description": f"# {role}\n\n**System Note:** AI service busy. Please edit manually."
        }