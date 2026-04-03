import time
import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load key from api.env
load_dotenv("api.env")
genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))

def call_gemini(prompt: str, model_name: str = "gemini-3.1-flash-lite-preview") -> dict:
    start = time.perf_counter()

    model = genai.GenerativeModel(model_name)
    
    # Simple call
    response = model.generate_content(prompt)

    latency_ms = (time.perf_counter() - start) * 1000

    # Extract usage
    try:
        usage = response.usage_metadata
        input_tokens = usage.prompt_token_count
        output_tokens = usage.candidates_token_count
    except AttributeError:
        # Fallback if usage metadata is missing
        input_tokens = 0
        output_tokens = 0

    return {
        "output": response.text,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "latency_ms": round(latency_ms, 2),
        "model": model_name,
    }
