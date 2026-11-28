import os
import re
import fitz  # PyMuPDF
from typing import Dict, List, Any, Optional
import numpy as np
from app.config import settings
import logging

logger = logging.getLogger("ResearchMindAI.Pipeline")
logging.basicConfig(level=logging.INFO)

# Lightweight mock embedding class for offline demo/mock mode
class MockEmbeddings:
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return [[float((hash(text) + i) % 1000) / 1000.0 for i in range(384)] for text in texts]

    def embed_query(self, text: str) -> List[float]:
        return [float((hash(text) + i) % 1000) / 1000.0 for i in range(384)]

    def __call__(self, text: str) -> List[float]:
        return self.embed_query(text)


class GeminiEmbeddings:
    """Direct Gemini embeddings using google-genai SDK (v1 endpoint, not v1beta)."""
    def __init__(self, api_key: str):
        from google import genai
        self.client = genai.Client(api_key=api_key)
        self.model = "models/gemini-embedding-001"

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        results = []
        for text in texts:
            r = self.client.models.embed_content(model=self.model, contents=text)
            results.append(r.embeddings[0].values)
        return results

    def embed_query(self, text: str) -> List[float]:
        r = self.client.models.embed_content(model=self.model, contents=text)
        return r.embeddings[0].values

    def __call__(self, text: str) -> List[float]:
        return self.embed_query(text)

# Simple Mock Vector Store to replicate FAISS if FAISS is not working or in mock mode
class MockVectorStore:
    def __init__(self, embeddings):
        self.embeddings = embeddings
        self.documents = []
        self.vectors = []

    @classmethod
    def from_texts(cls, texts: List[str], metadatas: List[Dict[str, Any]], embedding):
        store = cls(embedding)
        store.documents = [{"text": t, "metadata": m} for t, m in zip(texts, metadatas)]
        store.vectors = embedding.embed_documents(texts)
        return store

    def similarity_search(self, query: str, k: int = 4) -> List[Any]:
        query_vec = np.array(self.embeddings.embed_query(query))
        scores = []
        for doc_idx, vec in enumerate(self.vectors):
            vec_arr = np.array(vec)
            # Cosine similarity-like score
            dot_product = np.dot(query_vec, vec_arr)
            norm_q = np.linalg.norm(query_vec)
            norm_v = np.linalg.norm(vec_arr)
            score = dot_product / (norm_q * norm_v + 1e-9)
            scores.append((score, doc_idx))
        
        # Sort descending by score
        scores.sort(key=lambda x: x[0], reverse=True)
        top_k = scores[:k]
        
        # Wrap in LangChain Document style objects
        class Doc:
            def __init__(self, page_content, metadata):
                self.page_content = page_content
                self.metadata = metadata
        
        return [Doc(self.documents[idx]["text"], self.documents[idx]["metadata"]) for _, idx in top_k]

def extract_pdf_content(pdf_path: str) -> Dict[str, Any]:
    """
    Extracts text content and metadata from a PDF file using PyMuPDF.
    """
    logger.info(f"Extracting PDF content from {pdf_path}")
    doc = fitz.open(pdf_path)
    metadata = {
        "title": doc.metadata.get("title") or os.path.basename(pdf_path),
        "author": doc.metadata.get("author") or "Unknown",
        "subject": doc.metadata.get("subject") or "",
        "page_count": len(doc),
        "filename": os.path.basename(pdf_path)
    }
    
    full_text = ""
    pages_text = []
    
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text = page.get_text("text")
        full_text += text + "\n"
        pages_text.append({
            "page_num": page_num + 1,
            "text": text
        })
        
    return {
        "metadata": metadata,
        "full_text": full_text,
        "pages": pages_text
    }

def segment_sections(full_text: str) -> Dict[str, str]:
    """
    Segments a scientific paper's full text into key components:
    Abstract, Introduction, Methodology, Evaluation/Experiments, Related Work, Discussion, Conclusion.
    Uses regex boundaries and common headings.
    """
    sections = {
        "abstract": "",
        "introduction": "",
        "methodology": "",
        "evaluation": "",
        "related_work": "",
        "discussion": "",
        "conclusion": "",
        "general": ""
    }
    
    # Pre-clean text: reduce extra newlines but keep formatting
    text = re.sub(r'\r\n', '\n', full_text)
    
    # Define search patterns for sections (case insensitive)
    # We find offsets where these headers appear
    headings = {
        "abstract": [r'\babstract\b', r'\bsummary\b'],
        "introduction": [r'\b1\.?\s+introduction\b', r'\bintroduction\b'],
        "related_work": [r'\b2\.?\s+related\s+work\b', r'\b2\.?\s+literature\s+review\b', r'\brelated\s+work\b', r'\bliterature\s+review\b'],
        "methodology": [r'\bmethodology\b', r'\bproposed\s+method\b', r'\bmethods\b', r'\b3\.?\s+method\b', r'\b3\.?\s+proposed\b', r'\b3\.?\s+methodology\b', r'\barchitecture\b'],
        "evaluation": [r'\bevaluation\b', r'\bexperiments\b', r'\b4\.?\s+experiments\b', r'\b4\.?\s+evaluation\b', r'\bexperimental\s+results\b', r'\bresults\b'],
        "discussion": [r'\bdiscussion\b', r'\b5\.?\s+discussion\b'],
        "conclusion": [r'\bconclusion\b', r'\bconclusions\b', r'\b6\.?\s+conclusion\b', r'\bfuture\s+work\b']
    }
    
    positions = []
    for section_name, patterns in headings.items():
        found = False
        for pattern in patterns:
            for match in re.finditer(pattern, text, re.IGNORECASE):
                positions.append((match.start(), section_name))
                found = True
                break
            if found:
                break
                
    # Sort positions by where they occur in text
    positions.sort(key=lambda x: x[0])
    
    # If no headers detected, save all to general
    if not positions:
        sections["general"] = text
        return sections
        
    # Extract text slices between matched headers
    for i in range(len(positions)):
        start_pos, section_name = positions[i]
        end_pos = positions[i+1][0] if i + 1 < len(positions) else len(text)
        
        # Append content in case of multiple matches (e.g. headers repeated or broken)
        sections[section_name] += text[start_pos:end_pos].strip() + "\n"
        
    # Clean section names from the text itself
    for k in sections:
        sections[k] = sections[k].strip()
        
    # Heuristics: if some sections are empty, assign preceding content
    if not sections["abstract"] and positions:
        # Abstract is usually everything before Introduction
        first_idx = positions[0][0]
        sections["abstract"] = text[:first_idx].strip()
        
    return sections

def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[str]:
    """
    Splits text into chunks of chunk_size characters with chunk_overlap characters overlap.
    """
    if not text:
        return []
    
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - chunk_overlap
        
    return chunks

class RAGPipeline:
    def __init__(self, execution_mode: str = "mock"):
        self.execution_mode = execution_mode
        self.embeddings = self._init_embeddings()
        self.vector_stores = {} # Maps paper_id/analysis_id to FAISS / MockVectorStore

    def _init_embeddings(self):
        if self.execution_mode == "mock":
            logger.info("Initializing RAG with MockEmbeddings")
            return MockEmbeddings()
            
        elif self.execution_mode == "gemini":
            logger.info("Initializing RAG with Gemini Embeddings")
            return GeminiEmbeddings(api_key=settings.GEMINI_API_KEY)
                
        else: # ollama / local
            logger.info(f"Initializing RAG with local HuggingFace embeddings ({settings.HF_EMBEDDINGS_MODEL})")
            try:
                from langchain_community.embeddings import HuggingFaceBgeEmbeddings
                model_kwargs = {'device': 'cpu'}
                encode_kwargs = {'normalize_embeddings': True}
                return HuggingFaceBgeEmbeddings(
                    model_name=settings.HF_EMBEDDINGS_MODEL,
                    model_kwargs=model_kwargs,
                    encode_kwargs=encode_kwargs
                )
            except Exception as e:
                logger.error(f"Failed to initialize local HuggingFace embeddings: {e}. Falling back to MockEmbeddings.")
                return MockEmbeddings()

    def process_and_index(self, analysis_id: str, papers: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Processes list of paper dicts (from extract_pdf_content) and creates a vector store index for the analysis.
        """
        all_chunks = []
        all_metadatas = []
        
        for idx, paper in enumerate(papers):
            meta = paper["metadata"]
            sections = segment_sections(paper["full_text"])
            
            # Chunk each section separately to maintain context boundary metadata
            for sec_name, sec_text in sections.items():
                if not sec_text:
                    continue
                chunks = chunk_text(sec_text)
                for chunk in chunks:
                    all_chunks.append(chunk)
                    all_metadatas.append({
                        "paper_id": idx,
                        "title": meta["title"],
                        "filename": meta["filename"],
                        "section": sec_name
                    })
                    
        logger.info(f"Indexing {len(all_chunks)} chunks for analysis_id {analysis_id}")
        
        # Build vector store
        if self.execution_mode == "mock":
            vector_store = MockVectorStore.from_texts(all_chunks, all_metadatas, self.embeddings)
        else:
            try:
                from langchain_community.vectorstores import FAISS
                vector_store = FAISS.from_texts(
                    all_chunks,
                    self.embeddings,
                    metadatas=all_metadatas,
                    embedding=self.embeddings
                )
            except Exception as e:
                logger.error(f"Failed to create FAISS vector store: {e}. Falling back to MockVectorStore.")
                mock_emb = MockEmbeddings()
                vector_store = MockVectorStore.from_texts(all_chunks, all_metadatas, mock_emb)
                
        self.vector_stores[analysis_id] = vector_store
        
        return {
            "analysis_id": analysis_id,
            "chunk_count": len(all_chunks),
            "status": "indexed"
        }

    def query(self, analysis_id: str, question: str, k: int = 5) -> List[Dict[str, Any]]:
        """
        Performs similarity search on the FAISS / Mock index for an analysis session.
        """
        if analysis_id not in self.vector_stores:
            logger.warning(f"Analysis ID {analysis_id} not indexed. Querying without vector index.")
            return []
            
        vector_store = self.vector_stores[analysis_id]
        results = vector_store.similarity_search(question, k=k)
        
        return [
            {
                "content": doc.page_content,
                "metadata": doc.metadata
            }
            for doc in results
        ]

# Instantiate global pipeline
rag_pipeline = RAGPipeline(execution_mode=settings.EXECUTION_MODE)
