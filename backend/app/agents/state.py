from typing import TypedDict, List, Dict, Any

class AgentState(TypedDict):
    # Inputs
    papers: List[Dict[str, Any]]
    analysis_id: str
    
    # Outputs of various agent nodes
    summaries: Dict[str, Any]
    methodologies: Dict[str, Any]
    gaps: List[Dict[str, Any]]
    contradictions: List[Dict[str, Any]]
    novelty_scores: Dict[str, Any]
    radar: Dict[str, Any]
    lit_map: Dict[str, Any]
    judge_verdict: Dict[str, Any]
    evidence_traces: Dict[str, Any]
    
    # Process management
    logs: List[str]
    current_agent: str
