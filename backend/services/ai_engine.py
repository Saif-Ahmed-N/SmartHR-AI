import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.runnables import RunnableLambda
from dotenv import load_dotenv

load_dotenv()

def get_llm(temperature=0.7):
    """
    Smart Fallback Engine.
    Prioritizes models with available quota based on your dashboard.
    """
    
    # STRICT MODEL LIST (Based on your Screenshots)
    # 1. Gemini 3 Flash (0/20 usage - BEST)
    # 2. Gemma 3 27B (Smartest Open Model - 0 usage)
    # 3. Gemma 3 12B (Fast Backup)
    # 4. Gemma 3 4B (Super Fast Backup)
    MODEL_PRIORITY = [
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-3-flash",
        "gemma-3-27b-it",
        "gemma-3-12b-it",
        "gemma-3-4b-it",
        "gemma-3-1b-it"
    ]
    
    def fallback_logic(prompt_input):
        last_error = None
        for model_name in MODEL_PRIORITY:
            try:
                # print(f"[DEBUG] Using Model: {model_name}")
                llm = ChatGoogleGenerativeAI(
                    model=model_name, 
                    temperature=temperature,
                    google_api_key=os.getenv("GOOGLE_API_KEY"),
                    max_retries=1,
                )
                return llm.invoke(prompt_input)
            
            except Exception as e:
                error_str = str(e)
                # Filter for Quota (429) or Not Found (404)
                if any(x in error_str for x in ["429", "RESOURCE_EXHAUSTED", "404", "NOT_FOUND", "503"]):
                    print(f"[WARN] {model_name} failed. Switching to next...")
                    last_error = e
                    continue
                raise e
        
        print("[CRITICAL] All Gemini/Gemma models exhausted.")
        raise last_error

    return RunnableLambda(fallback_logic)