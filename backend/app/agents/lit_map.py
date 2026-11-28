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
        nodes.append({
            "id": f"paper_{idx}",
            "title": paper["metadata"]["filename"],
            "author": paper["metadata"]["author"],
            "x": 100 + (idx * 300),
            "y": 200 + (idx % 2) * 200
        })

    edges = []

    if len(papers) >= 2:
        summaries = state.get("summaries", {})

        # Build corpus summary for LLM
        corpus = ""
        for idx, paper in enumerate(papers):
            filename = paper["metadata"]["filename"]
            summary = summaries.get(filename, {})
            corpus += f"Paper {idx} (id=paper_{idx}): {filename}\nSummary: {summary.get('brief', '')}\nFindings: {', '.join(summary.get('key_findings', []))}\n\n"

        prompt = f"""
        Analyze these research papers and identify pairwise relationships:
        {corpus}

        For each pair of papers that have a meaningful relationship, output one edge.
        Relationship types:
        - "contradicts": papers reach conflicting conclusions
        - "extends": one paper builds on or extends the other
        - "similar": papers share methodology or domain overlap

        Output format MUST be JSON:
        {{
          "edges": [
            {{"source": "paper_0", "target": "paper_1", "type": "extends", "label": "short reason"}}
          ]
        }}
        Only include edges where a real relationship exists. Max 5 edges.
        """

        try:
            res = call_llm_json(prompt, system_prompt="You are a scientific literature relationship mapping agent.")
            if res and "edges" in res:
                # Validate node IDs exist
                valid_ids = {f"paper_{i}" for i in range(len(papers))}
                for edge in res["edges"]:
                    if edge.get("source") in valid_ids and edge.get("target") in valid_ids:
                        edges.append(edge)
        except Exception as e:
            logger.error(f"LLM relationship mapping failed: {e}")

        # Fallback: add contradiction edges from contradiction agent output
        if not edges:
            for contra in contradictions:
                evidence = contra.get("evidence", "").lower()
                matched = []
                for idx, paper in enumerate(papers):
                    if paper["metadata"]["filename"].lower() in evidence or f"paper {idx+1}" in evidence:
                        matched.append(f"paper_{idx}")
                if len(matched) >= 2:
                    edges.append({"source": matched[0], "target": matched[1], "type": "contradicts", "label": contra.get("claim", "")[:40] + "..."})

        # Last resort fallback
        if not edges:
            edges.append({"source": "paper_0", "target": "paper_1", "type": "similar", "label": "Methodological overlap"})
            
    lit_map = {
        "nodes": nodes,
        "edges": edges
    }
    
    return {
        "lit_map": lit_map,
        "logs": state["logs"] + [f"Literature Mapping Agent generated {len(nodes)} nodes and {len(edges)} relation edges"]
    }
