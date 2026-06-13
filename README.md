# ResearchMind AI: Agentic Multi-Agent Research Intelligence Platform

ResearchMind AI is a production-ready, scientific literature synthesis and question-answering assistant. Using an autonomous team of LangGraph agents, it parses multiple PDFs simultaneously, extracts key methodologies, clusters themes, discovers research gaps, detects conflicting claims, rates novelty, maps relationships in an interactive React Flow network graph, and exports evidence-backed PDF synthesis reports.

---

## Key Features

1. **Multi-Agent LangGraph Pipeline:** Orchestrates Summary, Methodology, Gap, Contradiction, Novelty, Radar, mapping, Judge, and Evidence agents sequentially to build a cohesive knowledge synthesis.
2. **Dual-Execution Core:** Runs locally using Ollama (Gemma 3, Llama 3.1) with seamless cloud API fallback (Gemini API) and an offline Demo/Mock mode that runs instantly without configuration.
3. **Evidence Traceability:** Indexes paper chunks in a local FAISS vector store, mapping every generated claim back to exact document lines and quotes to block hallucinations.
4. **Premium Dark Theme UI:** Features glassmorphism panels, glowing status nodes, a React Flow interactive relationship map, and real-time step-by-step progress tracking.

---

## Folder Architecture

```
ResearchMindAI/
├── backend/                  # FastAPI & LangGraph backend
│   ├── app/
│   │   ├── config.py         # App environment configuration
│   │   ├── pipeline.py       # PyMuPDF processing & FAISS index
│   │   ├── utils.py          # PDF Report Exporter & Mock Data
│   │   └── agents/           # LangGraph agents directory
│   │       ├── graph.py       # LangGraph compilation
│   │       ├── state.py       # TypedDict graph state
│   │       ├── llm.py         # LLM client routing (Ollama/Gemini/Mock)
│   │       └── [agent].py     # Dedicated agents nodes
│   ├── main.py               # FastAPI entry router
│   ├── requirements.txt      # Python backend packages
│   └── Dockerfile            # Container build config
├── frontend/                 # Next.js App Router client
│   ├── src/
│   │   ├── app/              # Frontend pages and context
│   │   └── components/       # React Flow map, agent logs, sidebar
│   ├── package.json          # Node packages list
│   └── Dockerfile            # Next.js Container build
└── render.yaml               # Render deploy blueprint
```

---

## Local Setup & Installation

### Prerequisite: Python 3.10+ and Node.js 18+

### 1. Start the Backend Server
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and configure your settings:
   ```bash
   # Use "mock" for instant offline testing, "gemini" for cloud API, or "ollama" for local model execution
   EXECUTION_MODE=mock
   GEMINI_API_KEY=your_key_here
   ```
5. Launch the FastAPI server:
   ```bash
   python main.py
   ```
   The backend will start running on [http://localhost:8000](http://localhost:8000).

### 2. Launch the Next.js Frontend Client
1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Boot the Next.js dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser to explore the dashboard.

---

## Verification & Testing

To run automated backend tests to verify pipeline segmentation and LangGraph compilation correctness:
```bash
cd backend
python -m unittest discover tests
```
