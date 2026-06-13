from langgraph.graph import StateGraph, END
from app.agents.state import AgentState
from app.agents.summary import run_summary_agent
from app.agents.methodology import run_methodology_agent
from app.agents.gap import run_gap_agent
from app.agents.contradiction import run_contradiction_agent
from app.agents.novelty import run_novelty_agent
from app.agents.radar import run_radar_agent
from app.agents.lit_map import run_lit_map_agent
from app.agents.judge import run_judge_agent
from app.agents.evidence import run_evidence_agent
from app.config import settings
import logging

logger = logging.getLogger("ResearchMindAI.Graph")

def build_agents_graph():
    """
    Builds and compiles the multi-agent LangGraph workflow.
    """
    logger.info("Building multi-agent graph workflow")
    workflow = StateGraph(AgentState)
    
    # Register all agent nodes
    workflow.add_node("summary_agent", run_summary_agent)
    workflow.add_node("methodology_agent", run_methodology_agent)
    workflow.add_node("gap_agent", run_gap_agent)
    workflow.add_node("contradiction_agent", run_contradiction_agent)
    workflow.add_node("novelty_agent", run_novelty_agent)
    workflow.add_node("radar_agent", run_radar_agent)
    workflow.add_node("judge_agent", run_judge_agent)
    workflow.add_node("lit_map_agent", run_lit_map_agent)
    workflow.add_node("evidence_agent", run_evidence_agent)
    
    # Establish sequential flow for deterministic, stable tracing
    workflow.set_entry_point("summary_agent")
    
    workflow.add_edge("summary_agent", "methodology_agent")
    workflow.add_edge("methodology_agent", "gap_agent")
    workflow.add_edge("gap_agent", "contradiction_agent")
    workflow.add_edge("contradiction_agent", "novelty_agent")
    workflow.add_edge("novelty_agent", "radar_agent")
    workflow.add_edge("radar_agent", "judge_agent")
    workflow.add_edge("judge_agent", "lit_map_agent")
    workflow.add_edge("lit_map_agent", "evidence_agent")
    workflow.add_edge("evidence_agent", END)
    
    # Compile workflow
    compiled_graph = workflow.compile()
    logger.info("Graph workflow successfully compiled")
    return compiled_graph

# Instantiate the global graph
agents_graph = build_agents_graph()
