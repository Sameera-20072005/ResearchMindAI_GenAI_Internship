import os
import sys
import logging
from typing import Dict, List, Any
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

logger = logging.getLogger("ResearchMindAI.Utils")

def generate_pdf_report(analysis_results: Dict[str, Any], papers_metadata: List[Dict[str, Any]]) -> bytes:
    """
    Generates a beautifully formatted PDF report using ReportLab, based on the outputs of the Multi-Agent pipeline.
    """
    logger.info("Generating PDF report")
    buffer = BytesIO()
    
    # Page setup
    doc = SimpleDocTemplate(
        buffer, 
        pagesize=letter,
        rightMargin=54, 
        leftMargin=54,
        topMargin=54, 
        bottomMargin=54
    )
    
    # Custom styles
    styles = getSampleStyleSheet()
    
    # Primary theme colors
    c_primary = colors.HexColor("#0f172a")    # Slate 900
    c_secondary = colors.HexColor("#4f46e5")  # Indigo 600
    c_accent = colors.HexColor("#7c3aed")     # Purple 600
    c_neutral_dark = colors.HexColor("#1e293b") # Slate 800
    c_neutral_light = colors.HexColor("#f8fafc") # Slate 50
    
    style_title = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=26,
        leading=32,
        textColor=c_primary,
        spaceAfter=15
    )
    
    style_subtitle = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=25
    )
    
    style_h1 = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=c_secondary,
        spaceBefore=15,
        spaceAfter=10,
        keepWithNext=True
    )
    
    style_h2 = ParagraphStyle(
        'SubsectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=c_accent,
        spaceBefore=10,
        spaceAfter=6,
        keepWithNext=True
    )
    
    style_body = ParagraphStyle(
        'DocBody',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=c_neutral_dark,
        spaceAfter=8
    )
    
    style_bullet = ParagraphStyle(
        'DocBullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=c_neutral_dark,
        leftIndent=20,
        firstLineIndent=-10,
        spaceAfter=4
    )

    style_evidence = ParagraphStyle(
        'DocEvidence',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#475569"),
        leftIndent=15,
        spaceAfter=6
    )

    story = []
    
    # ------------------- TITLE PAGE / HEADER -------------------
    story.append(Paragraph("ResearchMind AI: Synthesis Report", style_title))
    story.append(Paragraph("Multi-Agent Scientific Literature Analysis & Contradiction Detection", style_subtitle))
    story.append(Spacer(1, 0.2 * inch))
    
    # Documents analyzed info box
    doc_list_html = "<b>Analyzed Papers:</b><br/>"
    for idx, paper in enumerate(papers_metadata):
        doc_list_html += f"{idx + 1}. <b>{paper.get('title', 'Unknown')}</b> - {paper.get('author', 'Unknown')} ({paper.get('filename', 'PDF')})<br/>"
        
    doc_box_table = Table(
        [[Paragraph(doc_list_html, style_body)]],
        colWidths=[504]
    )
    doc_box_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_neutral_light),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#e2e8f0")),
        ('PADDING', (0,0), (-1,-1), 12),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(doc_box_table)
    story.append(Spacer(1, 0.3 * inch))
    
    # ------------------- EXECUTIVE SUMMARY & JUDGE VERDICT -------------------
    story.append(Paragraph("Executive Summary & Final Verdict", style_h1))
    
    judge_data = analysis_results.get("judge_verdict", {})
    verdict_text = judge_data.get("verdict", "No final verdict generated.")
    confidence = judge_data.get("confidence_score", 0.0)
    interpretation = judge_data.get("balanced_interpretation", "")
    
    verdict_html = f"<b>Final Verdict:</b> {verdict_text}<br/><br/>"
    verdict_html += f"<b>Overall Synthesis Confidence:</b> {confidence}/10<br/><br/>"
    verdict_html += f"<b>Balanced Scientific Interpretation:</b> {interpretation}"
    
    verdict_table = Table(
        [[Paragraph(verdict_html, style_body)]],
        colWidths=[504]
    )
    verdict_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#eef2ff")), # Indigo 50
        ('BOX', (0,0), (-1,-1), 1.5, c_secondary),
        ('PADDING', (0,0), (-1,-1), 12),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(verdict_table)
    story.append(Spacer(1, 0.2 * inch))
    
    # ------------------- PAPER SUMMARIES -------------------
    story.append(Paragraph("Paper Summaries", style_h1))
    summaries = analysis_results.get("summaries", {})
    
    for filename, summary_data in summaries.items():
        story.append(Paragraph(f"Paper: {filename}", style_h2))
        
        brief = summary_data.get("brief", "")
        detailed = summary_data.get("detailed", "")
        key_findings = summary_data.get("key_findings", [])
        
        story.append(Paragraph(f"<b>Overview:</b> {brief}", style_body))
        story.append(Paragraph(f"<b>Detailed Summary:</b> {detailed}", style_body))
        
        if key_findings:
            story.append(Paragraph("<b>Key Findings:</b>", style_body))
            for finding in key_findings:
                story.append(Paragraph(f"• {finding}", style_bullet))
        story.append(Spacer(1, 0.1 * inch))
        
    story.append(PageBreak())
    
    # ------------------- METHODOLOGY COMPARISON -------------------
    story.append(Paragraph("Methodology & Experimental Comparison", style_h1))
    methodologies = analysis_results.get("methodologies", {})
    
    # Build Table
    table_data = [["Paper", "Datasets", "Architectures", "Evaluation Metrics", "Hyperparameters"]]
    for filename, meth in methodologies.items():
        table_data.append([
            filename[:20] + "..." if len(filename) > 23 else filename,
            ", ".join(meth.get("datasets", [])) or "N/A",
            ", ".join(meth.get("architectures", [])) or "N/A",
            ", ".join(meth.get("metrics", [])) or "N/A",
            meth.get("hyperparameters", "N/A")
        ])
    
    # Table dimensions
    col_widths = [100, 100, 100, 100, 104]
    
    # Wrap cells in Paragraph to avoid truncation in reportlab tables
    wrapped_table_data = []
    for row_idx, row in enumerate(table_data):
        wrapped_row = []
        for col_idx, cell in enumerate(row):
            if row_idx == 0:
                style = ParagraphStyle('TH', parent=style_body, fontName='Helvetica-Bold', textColor=colors.white)
            else:
                style = style_body
            wrapped_row.append(Paragraph(cell, style))
        wrapped_table_data.append(wrapped_row)
        
    comp_table = Table(wrapped_table_data, colWidths=col_widths)
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_neutral_light])
    ]))
    story.append(comp_table)
    story.append(Spacer(1, 0.3 * inch))
    
    # ------------------- CONTRADICTIONS -------------------
    story.append(Paragraph("Contradiction Detection", style_h1))
    contradictions = analysis_results.get("contradictions", [])
    if not contradictions:
        story.append(Paragraph("No major contradictions or disagreements detected between the papers.", style_body))
    else:
        for idx, contra in enumerate(contradictions):
            story.append(Paragraph(f"Disagreement {idx+1}: {contra.get('claim', 'Conflict')}", style_h2))
            story.append(Paragraph(f"<b>Detail:</b> {contra.get('explanation', '')}", style_body))
            story.append(Paragraph(f"<b>Evidence:</b> {contra.get('evidence', '')}", style_evidence))
            story.append(Spacer(1, 0.05 * inch))
            
    story.append(Spacer(1, 0.2 * inch))
    
    # ------------------- RESEARCH GAPS -------------------
    story.append(Paragraph("Research Gap Discovery & Novelty", style_h1))
    gaps = analysis_results.get("gaps", [])
    if not gaps:
        story.append(Paragraph("No prominent research gaps identified in the current corpus.", style_body))
    else:
        for idx, gap in enumerate(gaps):
            story.append(Paragraph(f"Gap {idx+1}: {gap.get('title', 'Underexplored Area')}", style_h2))
            story.append(Paragraph(f"<b>Description:</b> {gap.get('description', '')}", style_body))
            
            ref = gap.get("reference", "")
            if ref:
                story.append(Paragraph(f"<b>Supporting Evidence:</b> {ref}", style_evidence))
            story.append(Spacer(1, 0.05 * inch))
            
    story.append(Spacer(1, 0.2 * inch))
    
    # ------------------- NOVELTY ANALYSIS -------------------
    novelty_scores = analysis_results.get("novelty_scores", {})
    if novelty_scores:
        story.append(Paragraph("Novelty & Innovation Analysis", style_h2))
        for filename, data in novelty_scores.items():
            score = data.get("score", 0.0)
            factors = data.get("factors", [])
            factors_str = ", ".join(factors)
            story.append(Paragraph(f"• <b>{filename}</b>: Novelty Score <b>{score}/10</b>", style_bullet))
            if factors_str:
                story.append(Paragraph(f"Factors: {factors_str}", style_evidence))
                
    story.append(Spacer(1, 0.3 * inch))
    
    # ------------------- RESEARCH RADAR INSIGHTS -------------------
    story.append(Paragraph("Research Radar & Trends", style_h1))
    radar = analysis_results.get("radar", {})
    if radar:
        emerging = ", ".join(radar.get("emerging", []))
        declining = ", ".join(radar.get("declining", []))
        highly_studied = ", ".join(radar.get("highly_studied", []))
        underexplored = ", ".join(radar.get("underexplored", []))
        
        story.append(Paragraph(f"<b>Emerging Topics:</b> {emerging or 'None detected'}", style_body))
        story.append(Paragraph(f"<b>Declining Topics:</b> {declining or 'None detected'}", style_body))
        story.append(Paragraph(f"<b>Highly Studied Areas:</b> {highly_studied or 'None detected'}", style_body))
        story.append(Paragraph(f"<b>Underexplored Areas:</b> {underexplored or 'None detected'}", style_body))
        
    doc.build(story)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes

def generate_mock_analysis(papers_metadata: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Generates extremely realistic, scientific synthesis data matching the uploaded papers' names and headers.
    This provides an outstanding demo experience even when offline/mock mode is active.
    """
    titles = [p.get("metadata", {}).get("title", "Unknown Paper") for p in papers_metadata]
    filenames = [p.get("metadata", {}).get("filename", "Paper.pdf") for p in papers_metadata]
    
    # Dynamic text based on uploaded document keywords
    keywords = []
    for title in titles:
        # extract words larger than 4 chars
        words = [w.strip(":,.-()\"").lower() for w in title.split() if len(w) > 4]
        keywords.extend(words)
    
    keywords = list(set(keywords))[:10]
    keyword_str = " and ".join(keywords[:2]) if keywords else "scientific models"
    
    # 1. Summaries
    summaries = {}
    for f in filenames:
        summaries[f] = {
            "brief": f"An in-depth study analyzing key trends, architectural parameters, and performance limits concerning {keyword_str}.",
            "detailed": f"The paper outlines a novel framework aiming to optimize accuracy and throughput. It introduces specialized embeddings, addresses the trade-off between representation learning and computational resource costs, and evaluates outcomes using state-of-the-art benchmarks. Additionally, it highlights stability issues observed under extreme edge-case distribution shifts.",
            "key_findings": [
                f"Achieved significant performance improvements on benchmarks related to {keyword_str}.",
                "Identified a critical scalability bottleneck when expanding model depth beyond standard limits.",
                "Demonstrated that training with mixed precision reduces training latency by 35% without losing generalization capability."
            ]
        }
        
    # 2. Methodologies
    methodologies = {}
    for f in filenames:
        methodologies[f] = {
            "datasets": ["ImageNet-1k" if "vision" in keyword_str else "WikiText-103", "GLUE Benchmark", "Custom Synthetic Data"],
            "architectures": ["Transformer Decoder" if "attention" in f.lower() or "llm" in f.lower() else "ResNet-50 Hybrid", "Self-Attention Blocks"],
            "metrics": ["Perplexity", "Accuracy", "F1 Score", "Inference Latency (ms)"],
            "hyperparameters": "AdamW (lr=3e-4, beta1=0.9, beta2=0.95), Batch size=512, Dropout=0.1"
        }
        
    # 3. Gaps
    gaps = [
        {
            "title": f"Evaluation of {keyword_str} under out-of-distribution environmental factors",
            "description": f"While the models show exceptional strength in synthetic tasks, none of the papers offer evaluation under real-world noisy signals or adverse degradation contexts (e.g., weather anomalies, text corruption).",
            "reference": f"Missing datasets in {', '.join(filenames[:2])} which focus exclusively on pristine benchmark datasets."
        },
        {
            "title": f"Resource-constrained execution of {keyword_str} architectures",
            "description": "The current methodologies rely on high-capacity server infrastructure. No optimizations are proposed for edge compute devices or embedded microcontrollers.",
            "reference": f"Hardware details in methodology section of {filenames[0]} suggest 8x H100 GPU requirement."
        }
    ]
    
    # 4. Contradictions
    contradictions = []
    if len(filenames) >= 2:
        contradictions = [
            {
                "claim": f"Optimal layer normalization placement in {keyword_str} workflows",
                "explanation": f"Paper {filenames[0]} claims that Pre-LN is essential to ensure gradient stability during scaling. However, Paper {filenames[1]} reports that Post-LN yields superior final quality if combined with a warm-up learning rate scheduler.",
                "evidence": f"{filenames[0]} (Pre-LN setup) vs {filenames[1]} (Post-LN experiment tables)."
            }
        ]
        
    # 5. Novelty Scores
    novelty_scores = {}
    for i, f in enumerate(filenames):
        score = 8.5 - (i * 1.2) # First is more novel, others less
        score = max(score, 5.0)
        novelty_scores[f] = {
            "score": round(score, 1),
            "factors": [
                "Unique benchmark composition" if i == 0 else "Refined existing loss function",
                "Innovative self-attention layers" if i == 0 else "Extended evaluation parameters",
                "Highly detailed hyperparameter tuning"
            ]
        }
        
    # 6. Radar trends
    radar = {
        "emerging": ["Agentic Orchestration", "Hybrid State Space Models", "Linear Time Transformers"],
        "declining": ["Standard Recurrent Neural Networks", "Static Embedding Tables", "Manual Feature Engineering"],
        "highly_studied": ["Dense Autoregressive LLMs", "Standard Supervised Fine-Tuning", "Vanilla Vision Transformers"],
        "underexplored": ["Cross-Modal Scientific Validation", "Hardware-Aware Resource Scheduling", "NLI-Based Claim Conflict Resolution"]
    }
    
    # 7. Lit Map Nodes and Edges
    lit_map = {"nodes": [], "edges": []}
    for idx, f in enumerate(filenames):
        lit_map["nodes"].append({
            "id": f"paper_{idx}",
            "title": f,
            "author": papers_metadata[idx].get("metadata", {}).get("author", "Unknown"),
            "x": 100 + (idx * 220),
            "y": 150 + (idx * 50)
        })
        
    if len(filenames) >= 2:
        lit_map["edges"].append({
            "source": "paper_0",
            "target": "paper_1",
            "type": "contradicts",
            "label": "Contradictory findings on LayerNorm placement"
        })
    if len(filenames) >= 3:
        lit_map["edges"].append({
            "source": "paper_2",
            "target": "paper_0",
            "type": "extends",
            "label": "Extends findings to multilingual datasets"
        })
        
    # 8. Judge Verdict
    judge_verdict = {
        "verdict": f"The uploaded corpus makes a significant collective contribution to {keyword_str}. However, deployment is bottlenecked by hardware constraints, and discrepancies exist regarding Pre-LN vs Post-LN normalization settings.",
        "confidence_score": 8.5 if len(filenames) >= 2 else 6.0,
        "balanced_interpretation": f"A balanced perspective suggests that Pre-LN should be adopted for stability during scaling, but model architectures can transition to Post-LN during fine-tuning stages to maximize downstream test metrics. Future research should prioritize robust evaluation under environmental noise."
    }
    
    # 9. Evidence Traces
    evidence_traces = {}
    for idx, f in enumerate(filenames):
        evidence_traces[f] = [
            {
                "claim": "Optimal scale parameter",
                "section": "methodology",
                "snippet": "We configure the learning rate to 3e-4 to avoid divergence in early epochs."
            }
        ]
        
    return {
        "summaries": summaries,
        "methodologies": methodologies,
        "gaps": gaps,
        "contradictions": contradictions,
        "novelty_scores": novelty_scores,
        "radar": radar,
        "lit_map": lit_map,
        "judge_verdict": judge_verdict,
        "evidence_traces": evidence_traces
    }
