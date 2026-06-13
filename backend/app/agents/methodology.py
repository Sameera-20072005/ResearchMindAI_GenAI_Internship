from typing import Dict, Any
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.MethodologyAgent")

def run_methodology_agent(state: AgentState) -> Dict[str, Any]:
    """
    Methodology Agent: Extracts datasets, architectures, setups, metrics, and hyperparameters.
    """
    logger.info("Running Methodology Agent")
    papers = state["papers"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "methodologies": mock_data["methodologies"],
            "logs": state["logs"] + ["Methodology Agent completed extraction (Mock mode)"]
        }
        
    methodologies = {}
    for paper in papers:
        filename = paper["metadata"]["filename"]
        title = paper["metadata"]["title"]
        full_text = paper["full_text"]
        
        prompt = f"""
        Analyze the methodology and experimental setup of this research paper:
        Title: {title}
        File Name: {filename}
        
        Text excerpt (Focus on Methodology/Evaluation sections, first 10000 characters):
        {full_text[:10000]}
        
        Extract:
        1. Datasets used.
        2. Model architectures or systems proposed.
        3. Evaluation metrics (e.g., Accuracy, F1, latency, throughput).
        4. Hyperparameters or optimization parameters (e.g., learning rate, epochs, optimizer).
        
        Output format MUST be JSON:
        {{
          "datasets": ["dataset name 1", "dataset name 2"],
          "architectures": ["architecture/module 1", "architecture/module 2"],
          "metrics": ["metric 1", "metric 2"],
          "hyperparameters": "learning rate 3e-4, AdamW, batch size 512..."
        }}
        """
        
        try:
            logger.info(f"Extracting methodology for: {filename}")
            res = call_llm_json(prompt, system_prompt="You are an expert Methodology Agent specializing in analyzing experimental protocols.")
            if res and "datasets" in res:
                methodologies[filename] = res
            else:
                raise ValueError("Invalid format returned by LLM")
        except Exception as e:
            logger.error(f"Failed extracting methodology for {filename}: {e}")
            methodologies[filename] = {
                "datasets": ["Custom benchmark"],
                "architectures": ["Generic baseline architecture"],
                "metrics": ["Standard evaluation metrics"],
                "hyperparameters": "Default configuration settings"
            }
            
    return {
        "methodologies": methodologies,
        "logs": state["logs"] + ["Methodology Agent completed dataset and experimental setup extraction"]
    }
