import json
import re
import requests
import logging
from typing import Dict
from app.config import settings

logger = logging.getLogger("ResearchMindAI.LLM")

def call_llm(prompt: str, system_prompt: str = "You are a helpful research assistant.", temperature: float = 0.2) -> str:
    """
    Calls the configured LLM based on execution mode (ollama, gemini, or mock).
    """
    mode = settings.EXECUTION_MODE
    logger.info(f"Calling LLM in mode: {mode}")

    if mode == "gemini" and settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_prompt
            )
            response = model.generate_content(
                prompt,
                generation_config={"temperature": temperature}
            )
            return response.text.strip()
        except Exception as e:
            logger.error(f"Gemini API execution failed: {e}. Falling back to mock response.")
            return f"[Gemini Fallback Response] Analysis based on system instructions: {system_prompt[:50]}..."

    elif mode == "ollama":
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        payload = {
            "model": settings.MODEL_REASONING,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "options": {"temperature": temperature},
            "stream": False
        }
        try:
            response = requests.post(url, json=payload, timeout=60)
            if response.status_code == 200:
                result_json = response.json()
                return result_json["message"]["content"].strip()
            else:
                logger.error(f"Ollama returned status {response.status_code}: {response.text}")
                # Fallback to general model if reasoning model fails
                payload["model"] = settings.MODEL_SUMMARIZATION
                response = requests.post(url, json=payload, timeout=60)
                if response.status_code == 200:
                    return response.json()["message"]["content"].strip()
        except Exception as e:
            logger.error(f"Ollama request failed: {e}. Ensure Ollama is running.")
            
        return "[Local Ollama connection failed. Verify settings or model downloads.]"

    else:
        # Mock/Demo Mode (handled at the agent level or general stub response)
        return "[Mock Response] The LLM is running in offline demo mode. Mock data is being served."

def call_llm_json(prompt: str, system_prompt: str = "", temperature: float = 0.2) -> Dict:
    """
    Helper to call the LLM and expect a JSON response. Parsed and verified.
    """
    sys_prompt = system_prompt + "\nYou MUST output ONLY a valid JSON object. Do not include markdown code block formatting (like ```json), commentary, or extra text."
    response = call_llm(prompt, system_prompt=sys_prompt, temperature=temperature)
    
    # Try cleaning markdown wrappers if present
    cleaned = response.strip()
    if cleaned.startswith("```"):
        # Remove first line
        lines = cleaned.split("\n")
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines[-1].startswith("```"):
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
        
    try:
        return json.loads(cleaned)
    except Exception as e:
        logger.error(f"Failed to parse JSON from LLM response: {e}. Raw response: {response}")
        # Try regex extract
        match = re.search(r'\{.*\}', cleaned, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except:
                pass
        return {}
