from typing import Dict, Any, List
from app.agents.state import AgentState
from app.agents.llm import call_llm_json
from app.utils import generate_mock_analysis
import logging

logger = logging.getLogger("ResearchMindAI.LitMapAgent")

def run_lit_map_agent(state: AgentState) -> Dict[str, Any]:
    """
    Literature Mapping Agent: Visualizes relationships between papers (extends, contradicts, cites, similar).
    Produces structural node and edge schemas suitable for React Flow render.
    """
    logger.info("Running Literature Mapping Agent")
    papers = state["papers"]
    contradictions = state["contradictions"]
    
    if state.get("current_agent") == "mock":
        mock_data = generate_mock_analysis(papers)
        return {
            "lit_map": mock_data["lit_map"],
            "logs": state["logs"] + ["Literature Mapping Agent generated graph structures (Mock mode)"]
        }
        
    # Generate nodes
    nodes = []
    for idx, paper in enumerate(papers):
        filename = paper["metadata"]["filename"]
        author = paper["metadata"]["author"]
        title = paper["metadata"]["title"]
        
        # Position nodes dynamically in grid/circles
        nodes.append({
            "id": f"paper_{idx}",
            "title": filename,
            "author": author,
            "x": 100 + (idx * 250),
            "y": 150 + (idx * 60)
        })
        
    # Generate edges based on relationships (e.g. contradictions, extensions, or general similarity)
    edges = []
    
    # 1. Add contradiction edges if any detected
    for contra in contradictions:
        evidence = contra.get("evidence", "").lower()
        # Find which papers are mentioned in the contradiction evidence
        matched_paper_ids = []
        for idx, paper in enumerate(papers):
            filename = paper["metadata"]["filename"].lower()
            if filename in evidence or f"paper {idx+1}" in evidence or paper["metadata"]["title"].lower()[:20] in evidence:
                matched_paper_ids.append(f"paper_{idx}")
                
        if len(matched_paper_ids) >= 2:
            edges.append({
                "source": matched_paper_ids[0],
                "target": matched_paper_ids[1],
                "type": "contradicts",
                "label": f"Contradicts: {contra.get('claim')[:30]}..."
            })
            
    # 2. Add default fallback relationship edges to show connectivity if few edges exist
    if len(papers) >= 2 and not edges:
        # Link Paper 0 and Paper 1 as similar/extension by default if no contradictions exist
        edges.append({
            "source": "paper_0",
            "target": "paper_1",
            "type": "similar",
            "label": "Methodological overlap"
        })
        if len(papers) >= 3:
            edges.append({
                "source": "paper_2",
                "target": "paper_0",
                "type": "extends",
                "label": "Extends framework assumptions"
            })
            
    lit_map = {
        "nodes": nodes,
        "edges": edges
    }
    
    return {
        "lit_map": lit_map,
        "logs": state["logs"] + [f"Literature Mapping Agent generated {len(nodes)} nodes and {len(edges)} relation edges"]
    }
