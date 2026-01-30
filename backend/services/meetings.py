import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# Initialize Groq Client
# Make sure GROQ_API_KEY is set in your .env and Render Dashboard
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def transcribe_audio(file_path):
    print(f"[INFO] Transcribing audio via Groq (Whisper): {file_path}")
    
    try:
        # Open the file in binary mode
        with open(file_path, "rb") as file:
            # Call Groq's Whisper Model
            transcription = client.audio.transcriptions.create(
                file=(file_path, file.read()), # Send file as bytes
                model="whisper-large-v3",      # The best open-source audio model
                response_format="json",        # We want just the text/json
                language="en",                 # optimization for English
                temperature=0.0                # 0.0 for most accurate transcription
            )
        
        return transcription.text

    except Exception as e:
        error_str = str(e)
        print(f"[ERROR] Groq Transcription Failed: {e}")
        
        if "401" in error_str:
            return "**Error:** Invalid GROQ_API_KEY. Please check your .env file."
        if "413" in error_str:
            return "**Error:** File is too large. Groq limits audio files to 25MB."
        
        return f"**Error:** Transcription failed. Details: {error_str}"