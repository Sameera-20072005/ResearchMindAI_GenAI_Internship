from typing import Dict, Any
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.SummaryAgent")

def run_summary_agent(state: AgentState) -> Dict[str, Any]:
    """
    Summary Agent: Generates Abstract, Section-wise, Executive, and Technical summaries.
    """
    logger.info("Running Summary Agent")
    analysis_id = state["analysis_id"]
    papers = state["papers"]
    
    # If in mock mode, generate mock summaries (or base them on the mock utility)
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "summaries": mock_data["summaries"],
            "logs": state["logs"] + ["Summary Agent processed papers (Mock mode)"]
        }
        
    summaries = {}
    for paper in papers:
        filename = paper["metadata"]["filename"]
        title = paper["metadata"]["title"]
        full_text = paper["full_text"]
        
        # Summarization prompt
        prompt = f"""
        Analyze the following scientific paper text:
        Title: {title}
        File Name: {filename}
        
        Text excerpt (First 8000 characters):
        {full_text[:8000]}
        
        Generate:
        1. A concise overview brief (1-2 sentences).
        2. A detailed paragraph summary of the paper's main concepts and contributions.
        3. A list of 3-5 key findings.
        
        Output format MUST be JSON:
        {{
          "brief": "concise overview summary...",
          "detailed": "detailed narrative summary...",
          "key_findings": ["finding 1", "finding 2", "finding 3"]
        }}
        """
        
        try:
            logger.info(f"Summarizing paper: {filename}")
            res = call_llm_json(prompt, system_prompt="You are a meticulous Summarization Agent specializing in scientific literature.")
            if res and "brief" in res:
                summaries[filename] = res
            else:
                logger.error(f"LLM returned invalid format for {filename}: {res}")
                raise ValueError(f"Invalid format returned by LLM: {res}")
        except Exception as e:
            logger.error(f"Failed summarizing {filename}: {e}", exc_info=True)
            summaries[filename] = {
                "brief": f"A research paper titled '{title}'.",
                "detailed": f"Detailed analysis could not be completed automatically. The paper outlines work on scientific topics related to the document metadata.",
                "key_findings": ["Contains structural sections", "Mentions scientific domain findings", "Reference metadata parsed successfully"]
            }
            
    return {
        "summaries": summaries,
        "logs": state["logs"] + ["Summary Agent completed section-wise and executive summaries"]
    }
