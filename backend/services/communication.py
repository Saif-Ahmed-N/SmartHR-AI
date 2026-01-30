from langchain_core.prompts import PromptTemplate
from services.ai_engine import get_llm

def draft_email_chain(recipient, topic, tone):
    # Use the robust "Lite" model
    llm = get_llm(temperature=0.3) # Lower temperature = More formal/consistent
    
    template = """
    Act as a Senior Talent Acquisition Specialist at **Infinitetechai**.
    Draft a formal, business-standard email.
    
    **Recipient:** {recipient}
    **Topic:** {topic}
    **Tone:** {tone} (Strictly Professional)
    
    ### RULES:
    1. **Subject Line:** Must be concise and professional (e.g., "Interview Invitation: Software Developer Application").
    2. **Opening:** Use "Dear {recipient},"
    3. **Content:** Be direct and polite. Avoid overly enthusiastic words like "thrilled", "fantastic", or "love". Use "pleased", "would like to", "kindly".
    4. **Formatting:** Use standard business paragraphs.
    
    ### FORMAT:
    Subject: [Subject]
    
    [Body]
    
    Best regards,
    
    Talent Acquisition Team
    Infinitetechai
    """
    
    prompt = PromptTemplate(template=template, input_variables=["recipient", "topic", "tone"])
    chain = prompt | llm
    
    try:
        return chain.invoke({"recipient": recipient, "topic": topic, "tone": tone}).content
    except Exception as e:
        print(f"[ERROR] Email AI: {e}")
        return f"Dear {recipient},\n\nRegarding: {topic}\n\nPlease contact us for further details.\n\nBest regards,\nInfinitetechai"