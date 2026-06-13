import os
from dotenv import load_dotenv

# Load environment variables from .env file if it exists
load_dotenv()

class Settings:
    # Execution Mode: "ollama", "gemini", or "mock"
    # Default to "mock" so it runs out-of-the-box for verification/judging
    EXECUTION_MODE: str = os.getenv("EXECUTION_MODE", "mock").lower()
    
    # FastAPI configs
    PORT: int = int(os.getenv("PORT", "8000"))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    
    # Ollama local settings
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    MODEL_SUMMARIZATION: str = os.getenv("MODEL_SUMMARIZATION", "gemma3")
    MODEL_REASONING: str = os.getenv("MODEL_REASONING", "llama3.1")
    MODEL_QA: str = os.getenv("MODEL_QA", "gemma3")
    
    # Cloud API keys
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # Local NLP Models
    HF_EMBEDDINGS_MODEL: str = os.getenv("HF_EMBEDDINGS_MODEL", "BAAI/bge-small-en-v1.5")
    NLI_MODEL: str = os.getenv("NLI_MODEL", "microsoft/deberta-v3-large-mnli")

settings = Settings()
