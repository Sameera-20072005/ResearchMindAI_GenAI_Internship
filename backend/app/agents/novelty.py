from typing import Dict, Any
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.NoveltyAgent")

def run_novelty_agent(state: AgentState) -> Dict[str, Any]:
    """
    Novelty Indicator Agent: Computes novelty score (0-10) and novelty factors for each paper.
    """
    logger.info("Running Novelty Agent")
    papers = state["papers"]
    summaries = state["summaries"]
    methodologies = state["methodologies"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "novelty_scores": mock_data["novelty_scores"],
            "logs": state["logs"] + ["Novelty Indicator Agent completed scores (Mock mode)"]
        }
        
    novelty_scores = {}
    for paper in papers:
        filename = paper["metadata"]["filename"]
        title = paper["metadata"]["title"]
        summary = summaries.get(filename, {})
        meth = methodologies.get(filename, {})
        
        prompt = f"""
        Analyze the innovation level of this research paper:
        Title: {title}
        File Name: {filename}
        
        Summary: {summary.get('detailed', '')}
        Methodology extracted: {meth}
        
        Rate the paper's novelty on a scale of 0 to 10. Consider:
        - New datasets proposed?
        - Architectural innovations (new layers, loss functions, structures)?
        - Evaluation uniqueness (novel testing scenarios, scale)?
        - Similarity to standard baselines (is it just a small extension)?
        
        Provide a numeric score and list specific positive or negative novelty factors.
        
        Output format MUST be JSON:
        {{
          "score": 7.8,
          "factors": [
            "✓ Introduced a new evaluation benchmark for scientific QA",
            "✓ Novel attention scaling coefficient",
            "✗ Evaluation setup relies on standard pre-existing datasets",
            "✗ Baseline comparison is limited to older models"
          ]
        }}
        """
        
        try:
            logger.info(f"Computing novelty score for: {filename}")
            res = call_llm_json(prompt, system_prompt="You are an objective, critical Novelty Indicator Agent who rates scientific innovation.")
            if res and "score" in res:
                novelty_scores[filename] = res
            else:
                raise ValueError("Invalid format returned by LLM")
        except Exception as e:
            logger.error(f"Failed to score novelty for {filename}: {e}")
            novelty_scores[filename] = {
                "score": 6.0,
                "factors": ["✓ Proposes a structured framework", "✗ Lacks major architectural breakthroughs", "✗ Standard evaluation methodology"]
            }
            
    return {
        "novelty_scores": novelty_scores,
        "logs": state["logs"] + ["Novelty Indicator Agent completed novelty scoring and factor extraction"]
    }
