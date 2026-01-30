import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure raw GenAI client
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

async def transcribe_audio(file_path):
    print(f"[INFO] Transcribing audio: {file_path}")
    
    # Priority List for Audio Models
    # 1. Native Audio Dialog (User Preference - Unlimited Quota in screenshots)
    # 2. Gemini 1.5 Flash (Standard, Fast, Stable)
    # 3. Gemini 1.5 Pro (Higher Intelligence, Slower)
    # 4. Gemini 2.0 Flash Exp (Experimental, Newest)
    AUDIO_MODEL_PRIORITY = [
        "gemini-2.5-flash-native-audio-dialog",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-2.0-flash-exp"
    ]

    try:
        # 1. Upload file to Gemini (We only need to do this once)
        print("[INFO] Uploading file to Google AI...")
        audio_file = genai.upload_file(file_path)
        
        last_error = None

        # 2. Loop through models until one works
        for model_name in AUDIO_MODEL_PRIORITY:
            print(f"[DEBUG] Attempting transcription with: {model_name}")
            try:
                model = genai.GenerativeModel(model_name)
                
                # 3. Prompt
                response = model.generate_content(
                    [audio_file, "Transcribe this meeting audio. Identify speakers and summarize key points."],
                    request_options={"timeout": 600}
                )
                
                print(f"[SUCCESS] Transcribed using {model_name}")
                return response.text
                
            except Exception as e:
                error_str = str(e)
                print(f"[WARN] Model '{model_name}' failed: {error_str}")
                
                # Check for specific "Stop" errors, otherwise continue to next model
                if "429" in error_str:
                    print("      -> Daily Limit Hit for this model. Switching...")
                elif "404" in error_str or "Not Found" in error_str:
                    print("      -> Model not available in this region. Switching...")
                
                last_error = e
                continue
        
        # If loop finishes without returning, all models failed
        print("[CRITICAL] All Audio Models exhausted.")
        if "429" in str(last_error):
            return "**Error:** Daily Audio Quota Exceeded on all models. Please try again tomorrow."
        return f"**Error:** Could not transcribe audio. Details: {str(last_error)}"

    except Exception as e:
        print(f"[ERROR] Upload/System Failed: {e}")
        return "**Error:** File upload failed. Please check your internet connection."