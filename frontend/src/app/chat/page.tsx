"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import axios from "axios";
import { MessageSquare, Send, Sparkles, BookOpen, Quote, Bot, User } from "lucide-react";
import Link from "next/link";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ filename: string; section: string; snippet: string }>;
}

export default function ResearchAssistantChat() {
  const { analysisId, papers, results, apiBaseUrl } = useAnalysis();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am your ResearchMind AI Assistant. I have indexed your uploaded scientific papers. Ask me single-paper, cross-paper, or comparative questions, and I will answer backed by source evidence traces.",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [activeMessageIdx, setActiveMessageIdx] = useState<number | null>(0); // Track which message's sources to show
  
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!analysisId || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <MessageSquare className="w-8 h-8 text-indigo-400" />
          <span>No active index found. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isSending) return;

    const userMessage: Message = { role: "user", content: inputVal };
    setMessages((prev) => [...prev, userMessage]);
    setInputVal("");
    setIsSending(true);

    try {
      const response = await axios.post(`${apiBaseUrl}/chat`, {
        analysis_id: analysisId,
        question: inputVal,
      });

      const assistantMessage: Message = {
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources || [],
      };

      setMessages((prev) => {
        const nextMsgs = [...prev, assistantMessage];
        // Set sources pane to show this new message's sources
        setActiveMessageIdx(nextMsgs.length - 1);
        return nextMsgs;
      });
    } catch (error) {
      console.error("Chat error:", error);
      const isStaleSession = (error as any)?.response?.status === 404;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: isStaleSession
            ? "Your session has expired (the backend was restarted). Please go to Upload Center and re-upload your papers to start a new session."
            : "Sorry, I encountered an error communicating with the RAG QA server. Verify it is running.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const activeSources = activeMessageIdx !== null ? messages[activeMessageIdx]?.sources || [] : [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto flex flex-col h-screen max-h-screen justify-between gap-6">
        {/* Header */}
        <div className="shrink-0">
          <h1 className="text-xl font-bold text-white">RAG Research Assistant Chat</h1>
          <p className="text-slate-400 text-xs mt-1">
            Perform comparative QA grounded in the uploaded papers. Click on any assistant response to view its source snippets.
          </p>
        </div>

        {/* Chat area */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
          {/* Conversational Dialog Box */}
          <div className="lg:col-span-2 flex flex-col border border-slate-800 bg-slate-900/30 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl min-h-0">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg, idx) => {
                const isAssistant = msg.role === "assistant";
                return (
                  <div
                    key={idx}
                    onClick={() => isAssistant && msg.sources && setActiveMessageIdx(idx)}
                    className={`flex gap-3 text-xs leading-relaxed p-4 rounded-2xl cursor-pointer transition-all ${
                      isAssistant
                        ? activeMessageIdx === idx
                          ? "bg-indigo-950/20 border border-indigo-500/20 shadow-md shadow-indigo-950/5 text-slate-200"
                          : "bg-slate-950/40 border border-slate-800/80 text-slate-300 hover:border-slate-700/50"
                        : "bg-slate-800/40 border border-slate-700/40 text-slate-100 self-end ml-12"
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 h-fit ${isAssistant ? "bg-indigo-600/10 text-indigo-400" : "bg-slate-700/20 text-slate-300"}`}>
                      {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className="space-y-2 flex-1">
                      <p className="font-semibold text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                        {isAssistant ? "ResearchMind Assistant" : "Researcher"}
                      </p>
                      <p className="font-normal whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      
                      {isAssistant && msg.sources && msg.sources.length > 0 && (
                        <div className="text-[9px] text-indigo-400/80 font-mono font-medium flex items-center gap-1 mt-2">
                          <BookOpen className="w-3 h-3" />
                          <span>Sources: {msg.sources.map((s, i) => `[Source ${i+1}]`).join(", ")} (Click bubble to inspect)</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Input form */}
            <form onSubmit={handleSend} className="p-4 border-t border-slate-800/80 bg-slate-950/40 flex gap-3 shrink-0">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Ask a question (e.g., 'Compare the proposed model architectures and datasets used')"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                disabled={isSending}
              />
              <button
                type="submit"
                disabled={isSending || !inputVal.trim()}
                className="p-3.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-600/25 transition-all shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Sources/References Panel */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden min-h-0">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10" />
            
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2 shrink-0">
              <Quote className="w-4 h-4" />
              <span>Grounding Evidence Traces</span>
            </h2>
            <p className="text-[10px] text-slate-400 leading-relaxed shrink-0">
              Below are the exact source text coordinates retrieved from the FAISS vector store that ground the selected assistant reply.
            </p>

            <div className="flex-1 overflow-y-auto space-y-4 pt-2 min-h-0">
              {activeSources.length > 0 ? (
                activeSources.map((src, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-800 bg-slate-950/45 space-y-2 shadow-md">
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                      <span className="font-bold text-slate-300 truncate max-w-[120px]" title={src.filename}>
                        {src.filename}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold uppercase tracking-wider">
                        {src.section || "General"}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 italic leading-relaxed">
                      "{src.snippet}"
                    </p>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center text-center text-[10px] text-slate-500 px-4">
                  Select an assistant message bubble containing sources to display validation traces.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
