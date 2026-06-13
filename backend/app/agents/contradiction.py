from typing import Dict, Any, List
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.ContradictionAgent")

def run_contradiction_agent(state: AgentState) -> Dict[str, Any]:
    """
    Contradiction Agent: Finds disagreements, conflicts, or diverging conclusions across papers.
    """
    logger.info("Running Contradiction Agent")
    papers = state["papers"]
    summaries = state["summaries"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "contradictions": mock_data["contradictions"],
            "logs": state["logs"] + ["Contradiction Detection Agent completed comparison (Mock mode)"]
        }
        
    if len(papers) < 2:
        return {
            "contradictions": [],
            "logs": state["logs"] + ["Contradiction Detection Agent skipped (Requires at least 2 papers)"]
        }
        
    # Collate summaries to compare claims
    corpus_summary = ""
    for idx, paper in enumerate(papers):
        filename = paper["metadata"]["filename"]
        summary = summaries.get(filename, {})
        corpus_summary += f"--- Paper {idx+1}: {filename} ---\n"
        corpus_summary += f"Overview: {summary.get('brief', '')}\n"
        corpus_summary += f"Key Findings: {', '.join(summary.get('key_findings', []))}\n\n"
        
    prompt = f"""
    Compare findings across the following papers:
    {corpus_summary}
    
    Identify if there are any contradictions, disagreements, or differing claims. 
    Examples of contradictions:
    - Paper A says X outperforms Y, Paper B says Y outperforms X in low-resource settings.
    - Paper A says learning rate Z is optimal, Paper B reports Z causes divergence.
    - Papers arrive at different conclusions regarding architecture choice, training speed, or parameter sensitivity.
    
    For each contradiction, provide:
    1. Claim: What is the conflicting claim?
    2. Explanation: Detail on why there is a conflict (e.g. differences in hardware, datasets, hyperparameters, or evaluation metrics).
    3. Evidence: Direct citations of the files/claims involved.
    
    Output format MUST be JSON:
    {{
      "contradictions": [
        {{
          "claim": "The conflicting core statement",
          "explanation": "Why they disagree or are in tension...",
          "evidence": "Paper X vs Paper Y on LayerNorm positioning"
        }}
      ]
    }}
    """
    
    try:
        res = call_llm_json(prompt, system_prompt="You are a critical Contradiction Detection Agent specializing in scientific peer review and controversy analysis.")
        if res and "contradictions" in res:
            contradictions = res["contradictions"]
        else:
            raise ValueError("Invalid format returned by LLM")
    except Exception as e:
        logger.error(f"Failed to detect contradictions: {e}")
        # Default empty or subtle mock
        contradictions = []
        
    return {
        "contradictions": contradictions,
        "logs": state["logs"] + [f"Contradiction Detection Agent detected {len(contradictions)} conflicting findings"]
    }
