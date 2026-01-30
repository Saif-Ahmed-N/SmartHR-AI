from langchain_core.prompts import PromptTemplate
from services.ai_engine import get_llm

def generate_onboarding_chain(role, department):
    llm = get_llm(temperature=0.7)
    
    template = """
    Create a detailed 5-Step Onboarding Checklist for a {role} in the {department} department at Infinitetechai.
    
    ### STRICT FORMATTING RULES:
    1. Use '## Step X: Title' for the 5 main phases.
    2. Use '- [ ] Task Description' for actionable items.
    3. Do NOT use nested lists or complex indentation. Keep it flat and clean.
    
    ### Example Output:
    ## Step 1: System Setup
    - [ ] Configure corporate email
    - [ ] Install VS Code and Git
    
    ## Step 2: Team Intro
    - [ ] Meet with Engineering Manager
    """
    
    prompt = PromptTemplate(template=template, input_variables=["role", "department"])
    chain = prompt | llm
    
    try:
        return chain.invoke({"role": role, "department": department}).content
    except Exception as e:
        return "## Error\n- [ ] Could not generate checklist. Please try again."