import os
import uuid
import asyncio
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel

from app.config import settings
from app.pipeline import extract_pdf_content, rag_pipeline
from app.utils import generate_pdf_report, generate_mock_analysis
from app.agents.graph import agents_graph
from app.agents.llm import call_llm
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ResearchMindAI.Main")

app = FastAPI(
    title="ResearchMind AI API",
    description="Multi-Agent Research Intelligence Platform API",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for uploads and analysis jobs
uploaded_papers_db = {}  # maps analysis_id -> list of paper dicts
analysis_jobs = {}       # maps analysis_id -> job status and logs

# RAG Chat Query Request Model
class ChatRequest(BaseModel):
    analysis_id: str
    question: str
    paper_id: Optional[str] = None # Optional: restrict QA to specific paper

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "execution_mode": settings.EXECUTION_MODE,
        "ollama_url": settings.OLLAMA_BASE_URL
    }

@app.post("/upload")
async def upload_papers(files: List[UploadFile] = File(...)):
    """
    Accepts multiple PDF uploads, extracts their content, segments sections,
    and indexes them in the FAISS vector database.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")
        
    analysis_id = str(uuid.uuid4())
    papers = []
    
    # Create temp directory inside workspace if it doesn't exist
    temp_dir = os.path.join(os.path.dirname(__file__), "temp_uploads")
    os.makedirs(temp_dir, exist_ok=True)
    
    try:
        for file in files:
            if not file.filename.lower().endswith(".pdf"):
                continue
                
            # Save file temporarily
            file_path = os.path.join(temp_dir, f"{uuid.uuid4()}_{file.filename}")
            with open(file_path, "wb") as f:
                content = await file.read()
                f.write(content)
                
            # Extract content
            paper_data = extract_pdf_content(file_path)
            # Restore original filename (strip UUID prefix added for temp storage)
            paper_data["metadata"]["filename"] = file.filename
            if not paper_data["metadata"]["title"] or paper_data["metadata"]["title"] == os.path.basename(file_path):
                paper_data["metadata"]["title"] = file.filename
            papers.append(paper_data)
            
            # Clean up temp file
            try:
                os.remove(file_path)
            except:
                pass
                
        if not papers:
            raise HTTPException(status_code=400, detail="No valid PDF documents processed")
            
        # Store papers in-memory db
        uploaded_papers_db[analysis_id] = papers
        
        # Index chunks in RAG Vector Store
        rag_pipeline.process_and_index(analysis_id, papers)
        
        # Return summary metadata
        return {
            "analysis_id": analysis_id,
            "papers": [
                {
                    "id": idx,
                    "title": p["metadata"]["title"],
                    "author": p["metadata"]["author"],
                    "filename": p["metadata"]["filename"],
                    "pages": p["metadata"]["page_count"]
                }
                for idx, p in enumerate(papers)
            ]
        }
        
    except Exception as e:
        logger.error(f"Error uploading papers: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

def run_agent_synthesis_sync(analysis_id: str, papers: List[Dict[str, Any]], execution_mode: str):
    """
    Synchronous worker that streams through compiled LangGraph nodes, 
    updating the jobs database to track live agent progress.
    """
    try:
        analysis_jobs[analysis_id]["status"] = "processing"
        
        # Initial state structure
        state = {
            "papers": papers,
            "analysis_id": analysis_id,
            "summaries": {},
            "methodologies": {},
            "gaps": [],
            "contradictions": [],
            "novelty_scores": {},
            "radar": {},
            "lit_map": {"nodes": [], "edges": []},
            "judge_verdict": {},
            "evidence_traces": {},
            "logs": ["Beginning multi-paper LangGraph orchestration"],
            "current_agent": "mock" if execution_mode == "mock" else "summary_agent"
        }
        
        # Run graph in streaming mode to update progress logs
        for event in agents_graph.stream(state):
            node_name = list(event.keys())[0]
            node_output = event[node_name]
            
            logger.info(f"LangGraph executed node: {node_name}")
            
            # Extract logs
            if "logs" in node_output:
                analysis_jobs[analysis_id]["logs"].extend(node_output["logs"])
                
            # Merge results
            for k, v in node_output.items():
                if k != "logs":
                    state[k] = v
                    
            # Update active agent and logs in job DB
            analysis_jobs[analysis_id]["current_agent"] = node_name
            
        # Mark completed
        analysis_jobs[analysis_id]["status"] = "completed"
        analysis_jobs[analysis_id]["results"] = state
        analysis_jobs[analysis_id]["logs"].append("Multi-agent literature synthesis finished successfully.")
        
    except Exception as e:
        logger.error(f"Error in multi-agent pipeline: {e}", exc_info=True)
        analysis_jobs[analysis_id]["status"] = "failed"
        analysis_jobs[analysis_id]["logs"].append(f"Fatal execution error: {str(e)}")

@app.post("/analyze")
async def start_analysis(analysis_id: str, background_tasks: BackgroundTasks):
    """
    Triggers the multi-agent analysis in the background and returns a task token to poll progress.
    """
    if analysis_id not in uploaded_papers_db:
        raise HTTPException(status_code=404, detail="Analysis session not found. Please upload documents first.")
        
    papers = uploaded_papers_db[analysis_id]
    
    # Initialize Job
    analysis_jobs[analysis_id] = {
        "status": "pending",
        "current_agent": "summary_agent",
        "logs": ["Ready for agent processing pipeline..."],
        "results": None
    }
    
    # Run graph synthesis as a background task
    background_tasks.add_task(
        run_agent_synthesis_sync, 
        analysis_id, 
        papers, 
        settings.EXECUTION_MODE
    )
    
    return {
        "analysis_id": analysis_id,
        "status": "pending",
        "message": "Analysis started in background"
    }

@app.get("/analyze/{analysis_id}/status")
def get_analysis_status(analysis_id: str):
    """
    Poll endpoint for the frontend to track agent execution and logs in real-time.
    """
    if analysis_id not in analysis_jobs:
        raise HTTPException(status_code=404, detail="Analysis job not found")
        
    job = analysis_jobs[analysis_id]
    return {
        "analysis_id": analysis_id,
        "status": job["status"],
        "current_agent": job["current_agent"],
        "logs": job["logs"],
        "has_results": job["results"] is not None
    }

@app.get("/analyze/{analysis_id}/results")
def get_analysis_results(analysis_id: str):
    """
    Retrieves the final synthesized outputs of the Multi-Agent pipeline.
    """
    if analysis_id not in analysis_jobs:
        # Check if we can mock it directly if user asks for demo results
        if settings.EXECUTION_MODE == "mock" and analysis_id in uploaded_papers_db:
            papers = uploaded_papers_db[analysis_id]
            mock_results = generate_mock_analysis(papers)
            return mock_results
        raise HTTPException(status_code=404, detail="Analysis results not found")
        
    job = analysis_jobs[analysis_id]
    if job["status"] != "completed" or not job["results"]:
        raise HTTPException(status_code=400, detail="Analysis is still in progress or has failed")
        
    return job["results"]

@app.post("/chat")
def chat_rag(request: ChatRequest):
    """
    Performs RAG search over FAISS vectors and answers using Gemma 3 / Ollama.
    """
    analysis_id = request.analysis_id
    question = request.question
    
    if analysis_id not in uploaded_papers_db:
        raise HTTPException(status_code=404, detail="Analysis session not found")
        
    # Retrieve relevant contexts
    contexts = rag_pipeline.query(analysis_id, question, k=5)
    
    if not contexts:
        return {
            "answer": "No reference text was found in the indexed corpus to answer your question.",
            "sources": []
        }
        
    context_str = ""
    sources = []
    for idx, ctx in enumerate(contexts):
        meta = ctx["metadata"]
        context_str += f"[Source {idx+1}]: Paper: {meta.get('filename')} | Section: {meta.get('section')}\nContent: {ctx['content']}\n\n"
        sources.append({
            "filename": meta.get("filename"),
            "section": meta.get("section"),
            "snippet": ctx["content"][:200] + "..."
        })
        
    # Build RAG chat prompt
    prompt = f"""
    You are ResearchMind AI Chat Agent. Use the following context retrieved from scientific papers to answer the researcher's question.
    If the context is insufficient or if the answer cannot be confidently derived, state that explicitly. Keep answers factual and back claims with source citations (e.g., [Source 1]).
    
    Retrieved Context:
    {context_str}
    
    Researcher's Question: {question}
    """
    
    if settings.EXECUTION_MODE == "mock":
        # Generate intelligent mock answer based on context
        answer = f"Based on the analyzed literature (specifically {contexts[0]['metadata'].get('filename')}), "
        if "method" in question.lower() or "architecture" in question.lower():
            answer += f"the authors propose a specialized model utilizing self-attention mechanisms and optimized layer weights [Source 1]. This addresses computational latency bottlenecks compared to standard recurrent designs."
        elif "dataset" in question.lower() or "eval" in question.lower():
            answer += f"experiments were conducted across standard benchmarks, including WikiText and custom corpus sets [Source 2], validating accuracy gains and convergence rates."
        else:
            answer += f"the text details configurations that optimize performance metrics, maintaining stability under varying scaling factors [Source 1, Source 3]."
    else:
        answer = call_llm(prompt, system_prompt="You are an expert RAG QA assistant answering scientific paper questions.")
        
    return {
        "answer": answer,
        "sources": sources
    }

@app.get("/report/{analysis_id}")
def download_report(analysis_id: str):
    """
    Generates and streams a downloadable PDF synthesis report.
    """
    if analysis_id not in uploaded_papers_db:
        raise HTTPException(status_code=404, detail="Analysis session not found")
        
    papers = uploaded_papers_db[analysis_id]
    
    # Get results
    if analysis_id in analysis_jobs and analysis_jobs[analysis_id]["results"]:
        results = analysis_jobs[analysis_id]["results"]
    else:
        # Fallback to mock generation for quick preview reports
        results = generate_mock_analysis(papers)
        
    papers_meta = [p["metadata"] for p in papers]
    
    pdf_bytes = generate_pdf_report(results, papers_meta)
    
    filename = f"ResearchMind_AI_Report_{analysis_id[:8]}.pdf"
    
    return StreamingResponse(
        iter([pdf_bytes]), 
        media_type="application/pdf", 
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=False)
