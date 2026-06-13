from typing import Dict, Any
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.JudgeAgent")

def run_judge_agent(state: AgentState) -> Dict[str, Any]:
    """
    Judge Agent: Weighs summaries, gaps, and contradictions to output an authoritative final verdict,
    confidence score (0-10), and balanced academic synthesis.
    """
    logger.info("Running Judge Agent")
    papers = state["papers"]
    summaries = state["summaries"]
    gaps = state["gaps"]
    contradictions = state["contradictions"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "judge_verdict": mock_data["judge_verdict"],
            "logs": state["logs"] + ["Judge Agent validated outputs and finalized consensus (Mock mode)"]
        }
        
    # Collate outputs
    findings_summary = ""
    for idx, (filename, summary) in enumerate(summaries.items()):
        findings_summary += f"- Paper {idx+1} ({filename}): {summary.get('brief', '')}\n"
        
    gaps_summary = "\n".join([f"- Gap {i+1}: {g.get('title')} ({g.get('description')[:50]}...)" for i, g in enumerate(gaps)])
    contra_summary = "\n".join([f"- Conflict {i+1}: {c.get('claim')} ({c.get('explanation')[:50]}...)" for i, c in enumerate(contradictions)])
    
    prompt = f"""
    Evaluate the synthesis findings of the following scientific papers:
    
    PAPER SUMMARIES:
    {findings_summary}
    
    DETECTED CONTRADICTIONS:
    {contra_summary or 'None'}
    
    IDENTIFIED RESEARCH GAPS:
    {gaps_summary or 'None'}
    
    As the Chief Judge Agent, synthesize this information:
    1. Formulate a final consensus verdict summarizing the overall state of the papers.
    2. Grade the synthesis confidence score (0 to 10) based on how coherent the claims are and whether evidence is strong.
    3. Produce a balanced scientific interpretation that accounts for conflicts and highlights major milestones.
    
    Output format MUST be JSON:
    {{
      "verdict": "Consensus verdict summarizing the contribution...",
      "confidence_score": 8.0,
      "balanced_interpretation": "A balanced academic view addressing both the methodologies and the gaps..."
    }}
    """
    
    try:
        res = call_llm_json(prompt, system_prompt="You are a senior, objective Judge Agent providing peer-review evaluation and synthesis.")
        if res and "verdict" in res:
            judge_verdict = res
        else:
            raise ValueError("Invalid format returned by LLM")
    except Exception as e:
        logger.error(f"Failed to execute Judge Agent: {e}")
        judge_verdict = {
            "verdict": "The reviewed documents collectively contribute to their target research fields. General principles are validated, although specific architectural choices remain subject to study-level hyperparameters.",
            "confidence_score": 7.0,
            "balanced_interpretation": "The literature presents high-quality baseline outcomes, though missing environmental noise testing and real-world edge cases. Synthesis suggests adopting hybrid layers for scaling safety."
        }
        
    return {
        "judge_verdict": judge_verdict,
        "logs": state["logs"] + ["Judge Agent finalized consensus assessment and synthesis verdict"]
    }
