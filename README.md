
# RootCause AI
### Intelligent Root Cause Analysis Using Agentic RAG

An AI-powered software failure investigation platform that combines Agentic RAG, Hybrid Search, LLM Orchestration and automated web research to identify potential root causes of software errors and deliver evidence-grounded solutions.

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)
![LangGraph](https://img.shields.io/badge/LangGraph-Agentic_AI-1C3C3C)
![Qdrant](https://img.shields.io/badge/Qdrant-Vector_Database-DC244C)
![Gemini](https://img.shields.io/badge/Gemini-Generative_AI-4285F4)
![RAG](https://img.shields.io/badge/Architecture-Agentic_RAG-147C68)

## Overview

RootCause AI simplifies software debugging by analyzing error logs, retrieving relevant technical documentation, validating evidence and generating ranked root cause hypotheses with actionable recommendations.

Unlike conventional AI chatbots, it uses a structured agentic workflow with conditional web research and citation-backed reasoning to reduce unsupported responses and manual troubleshooting effort.

## Key Features

- **Agentic AI:** Six-stage investigation workflow orchestrated using LangGraph.
- **Advanced RAG:** Semantic Search, BM25, Reciprocal Rank Fusion (RRF) and Cross-Encoder Reranking.
- **Intelligent Diagnosis:** Ranked root causes, confidence indicators, highlighted keywords and verification steps.
- **Knowledge Base:** 19 technical documentation sources, 2,330 document chunks and 384-dimensional vector embeddings.
- **Web Research:** Conditional external evidence retrieval using Tavily Search API.
- **Evidence-Grounded Responses:** Technical citations and expandable evidence explorer.
- **Interactive Frontend:** Professional React interface with live investigation progress, error log uploads and diagnostic reports.
- **Investigation Management:** SQLite history, follow-up investigations, resolution tracking and analytics.
- **Security:** Best-effort credential masking, environment-based API configuration and controlled task execution.

## System Architecture

```mermaid
flowchart TD
    A[React + Vite Frontend] --> B[FastAPI Backend]
    B --> C[LangGraph Agentic Workflow]
    C --> D[Hybrid RAG Engine]
    C --> E[Gemini LLM]
    C --> F[Tavily Web Research]
    D --> G[Qdrant Vector Database]
    D --> H[BM25 Keyword Search]
    D --> I[Cross-Encoder Reranking]
    C --> J[Diagnostic Report]
    J --> K[SQLite Storage]
    J --> A
```

## Agentic Investigation Workflow

```mermaid
flowchart LR
    A[Error Analysis] --> B[Retrieval]
    B --> C[Evidence Validation]
    C --> D{Sufficient Evidence?}
    D -->|Yes| F[Diagnosis]
    D -->|No| E[Web Research]
    E --> F
    F --> G[Review]
    G --> H[Final Report]
```

## Hybrid RAG Pipeline

```mermaid
flowchart TD
    A[Investigation Query] --> B[Semantic Search]
    A --> C[BM25 Search]
    B --> D[Reciprocal Rank Fusion]
    C --> D
    D --> E[Cross-Encoder Reranking]
    E --> F[Relevant Evidence]
    F --> G[LLM Diagnosis]
```

The retrieval pipeline combines dense vector retrieval and sparse keyword matching to identify relevant documentation for technical errors, dependency conflicts and configuration issues.

## Technology Stack

| Component | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Generative AI | Google Gemini |
| Agentic AI | LangChain, LangGraph |
| Embeddings | Sentence Transformers, all-MiniLM-L6-v2 |
| Vector Database | Qdrant |
| Hybrid Retrieval | Semantic Search, BM25, RRF |
| Reranking | ms-marco-MiniLM-L-6-v2 |
| Web Research | Tavily API |
| Backend | FastAPI, Uvicorn, REST API |
| Frontend | React, Vite, CSS, Lucide React |
| Visualization | Recharts |
| Database | SQLite |

## Supported Use Cases

- Python, JavaScript and Node.js runtime errors.
- Flutter, Android and Gradle build failures.
- Prisma and PostgreSQL database connectivity issues.
- React and FastAPI application errors.
- Dependency conflicts and missing packages.
- API failures and environment misconfigurations.
- DevOps troubleshooting and software incident investigation.

## Project Structure

```text
RootCause-AI/
├── agents/              # Agentic workflow
├── api/                 # FastAPI endpoints
├── config/              # Configuration
├── data/                # Data resources
├── evaluation/          # Evaluation resources
├── knowledge_base/      # Technical documentation
├── rag/                 # Hybrid retrieval pipeline
├── services/            # Investigation services
├── storage/             # Database management
├── tests/               # Testing resources
├── utils/               # Utility and security functions
├── frontend/           # React application
├── build_knowledge_base.py
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

**Prerequisites:** Python 3.11, Node.js, npm, Git, Gemini API key and Tavily API key.

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd RootCause-AI
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate
```

```bash
python -m pip install -r requirements.txt
```

### 2. Configure environment variables

Create a `.env` file using `.env.example` as a reference.

```env
GEMINI_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key
```

### 3. Build the knowledge base

```bash
python build_knowledge_base.py
```

### 4. Start the backend

```bash
python -m uvicorn api.server:app --host 127.0.0.1 --port 8000 --workers 1
```

API documentation: http://127.0.0.1:8000/docs

### 5. Start the frontend

Open a separate terminal:

```bash
cd frontend
npm ci
npm run dev
```

Application: http://127.0.0.1:5173

## How It Works

1. Enter or upload a software error log.
2. Provide technology and optional environment details.
3. Start the agentic investigation.
4. Review ranked root causes and recommended solutions.
5. Explore supporting evidence and technical citations.
6. Perform follow-up investigations or mark the issue as resolved.

## Evaluation and Limitations

Evaluation criteria include root cause accuracy, retrieval relevance, citation correctness, evidence coverage and investigation latency. Formal benchmark results are pending.

Diagnostic recommendations represent potential root causes rather than guaranteed solutions. Performance depends on documentation coverage, input context and external API availability. The application is designed for local development and uses best-effort credential masking.

## Future Enhancements

- Automated RAG evaluation and benchmarking.
- GitHub and VS Code integration.
- Version-aware documentation retrieval.
- Automated source code analysis.
- Cloud deployment and authentication.
- Enterprise observability and incident management integration.

## Technical Keywords

Agentic AI · Agentic RAG · Retrieval-Augmented Generation · Generative AI · Large Language Models · LLM Orchestration · LangGraph · LangChain · NLP · Hybrid Search · Semantic Search · Vector Embeddings · Vector Database · BM25 · RRF · Cross-Encoder Reranking · Prompt Engineering · Root Cause Analysis · Automated Debugging · AIOps · Full-Stack AI

## Developer

**Felix Thomas Roy**

Computer Science and Engineering | AI & Machine Learning

---

If you find this project useful, consider giving it a star.

**RootCause AI — From software errors to evidence-grounded solutions.**
