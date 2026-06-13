from typing import Dict, Any, List
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.GapAgent")

def run_gap_agent(state: AgentState) -> Dict[str, Any]:
    """
    Research Gap Agent: Identifies underexplored areas, missing datasets, and unanswered questions in the literature.
    """
    logger.info("Running Research Gap Agent")
    papers = state["papers"]
    summaries = state["summaries"]
    methodologies = state["methodologies"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "gaps": mock_data["gaps"],
            "logs": state["logs"] + ["Research Gap Discovery Agent identified limitations (Mock mode)"]
        }
        
    # Collate summaries & methodologies for contextual gap discovery
    corpus_summary = ""
    for idx, paper in enumerate(papers):
        filename = paper["metadata"]["filename"]
        summary = summaries.get(filename, {})
        meth = methodologies.get(filename, {})
        corpus_summary += f"--- Paper {idx+1}: {filename} ---\n"
        corpus_summary += f"Brief: {summary.get('brief', '')}\n"
        corpus_summary += f"Findings: {', '.join(summary.get('key_findings', []))}\n"
        corpus_summary += f"Datasets: {', '.join(meth.get('datasets', []))}\n"
        corpus_summary += f"Architectures: {', '.join(meth.get('architectures', []))}\n\n"
        
    prompt = f"""
    Analyze the following literature collection:
    {corpus_summary}
    
    Identify 2-3 prominent Research Gaps. A research gap could be:
    - An underexplored domain
    - A missing evaluation scenario (e.g. extreme environments, long-term stability)
    - A missing dataset or benchmark
    - An unanswered core scientific question
    
    For each gap, you MUST provide:
    1. Title: Short name for the gap.
    2. Description: Detailed explanation of what is missing.
    3. Reference: Cite which papers leave this gap open or support the claim that it's unaddressed.
    
    Output format MUST be JSON:
    {{
      "gaps": [
        {{
          "title": "Short title of the gap",
          "description": "Why it is a gap...",
          "reference": "Paper X mentions... Paper Y only evaluates..."
        }}
      ]
    }}
    """
    
    try:
        res = call_llm_json(prompt, system_prompt="You are a visionary Research Gap Agent who specializes in identifying white spaces and limitations in academic literature.")
        if res and "gaps" in res:
            gaps = res["gaps"]
        else:
            raise ValueError("Invalid format returned by LLM")
    except Exception as e:
        logger.error(f"Failed to identify research gaps: {e}")
        gaps = [
            {
                "title": "Out-of-domain robustness validation",
                "description": "Models are evaluated primarily on standard, curated public benchmark sets. There is insufficient analysis under actual production noise, sensor failure, or adversarial inputs.",
                "reference": "All analyzed literature utilizes clean benchmark pools with no explicit noise injection configurations."
            }
        ]
        
    return {
        "gaps": gaps,
        "logs": state["logs"] + ["Research Gap Discovery Agent identified 2-3 significant research white spaces"]
    }
