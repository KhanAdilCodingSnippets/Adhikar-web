import os
import itertools
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

# Load the keys from the .env file
load_dotenv()

# Gather all 5 keys into a list
api_keys = [
    os.getenv("GEMINI_KEY_1"),
    os.getenv("GEMINI_KEY_2"),
    os.getenv("GEMINI_KEY_3"),
    os.getenv("GEMINI_KEY_4"),
    os.getenv("GEMINI_KEY_5")
]

# Filter out any empty keys
valid_keys = [key for key in api_keys if key]

if not valid_keys:
    raise ValueError("No valid Gemini API keys found in the .env file!")

# Create the Round-Robin Iterator
key_cycle = itertools.cycle(valid_keys)

def get_gemini_model():
    """
    Fetches the next API key in the rotation and returns a fresh Gemini model instance.
    """
    next_key = next(key_cycle)
    
    # Using the active gemini-2.5-flash model
    model = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=next_key,
        temperature=0.3 
    )
    
    masked_key = f"...{next_key[-4:]}"
    print(f"[System] Using API Key ending in: {masked_key}")
    
    return model