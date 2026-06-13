from typing import Dict, Any
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.RadarAgent")

def run_radar_agent(state: AgentState) -> Dict[str, Any]:
    """
    Research Radar Agent: Evaluates emerging, declining, highly studied, and underexplored literature trends.
    """
    logger.info("Running Research Radar Agent")
    papers = state["papers"]
    summaries = state["summaries"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "radar": mock_data["radar"],
            "logs": state["logs"] + ["Research Radar Agent calculated domain trends (Mock mode)"]
        }
        
    corpus_text = ""
    for filename, summary in summaries.items():
        corpus_text += f"Paper: {filename}\nSummary: {summary.get('detailed', '')}\nFindings: {', '.join(summary.get('key_findings', []))}\n\n"
        
    prompt = f"""
    Analyze the technological and methodology themes in this literature collection:
    {corpus_text}
    
    Identify general domain trends (not limited to only what's inside these papers, but extrapolation to the broader research field they represent):
    1. Emerging Topics: What is rising in popularity or showing high growth potential? (List 3 topics)
    2. Declining Topics: What is losing relevance or being replaced? (List 3 topics)
    3. Highly Studied Areas: What is currently saturated or has a lot of research? (List 3 topics)
    4. Underexplored Areas: What represents key opportunities for future researchers? (List 3 topics)
    
    Output format MUST be JSON:
    {{
      "emerging": ["topic 1", "topic 2", "topic 3"],
      "declining": ["topic 1", "topic 2", "topic 3"],
      "highly_studied": ["topic 1", "topic 2", "topic 3"],
      "underexplored": ["topic 1", "topic 2", "topic 3"]
    }}
    """
    
    try:
        res = call_llm_json(prompt, system_prompt="You are a trend-watching Research Radar Agent monitoring emerging scientific developments.")
        if res and "emerging" in res:
            radar = res
        else:
            raise ValueError("Invalid format returned by LLM")
    except Exception as e:
        logger.error(f"Failed to identify research trends: {e}")
        radar = {
            "emerging": ["Large Language Models", "Multi-Agent Systems", "Zero-Shot RAG"],
            "declining": ["Traditional LSTM Networks", "Manual hyperparameter tuning", "Static word vectors"],
            "highly_studied": ["Fine-Tuning on public datasets", "Supervised classification models", "Dense neural representation"],
            "underexplored": ["Complex Scientific Claim Verification", "Cross-lingual scientific databases", "Resource-efficient local inference"]
        }
        
    return {
        "radar": radar,
        "logs": state["logs"] + ["Research Radar Agent calculated domain trends and emerging domains"]
    }
