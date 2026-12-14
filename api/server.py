from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

from storage.database import (
    init_db,
    get_investigation,
    get_history,
    update_investigation,
    delete_investigation,
    get_analytics
)

from services.investigation import (
    submit_investigation,
    QueueFullError
)


@asynccontextmanager
async def lifespan(app: FastAPI):

    init_db()

    yield


app = FastAPI(
    title="RootCause AI",
    description=(
        "Intelligent Root Cause Analysis "
        "Using Agentic RAG"
    ),
    version="1.0.0",
    lifespan=lifespan
)


class InvestigationRequest(BaseModel):

    error_log: str = Field(
        min_length=3,
        max_length=30000
    )

    environment: str = Field(
        default="",
        max_length=3000
    )

    technology: str = Field(
        default="Auto Detect",
        max_length=100
    )


class ResolutionRequest(BaseModel):

    resolved: bool


class FollowUpRequest(BaseModel):

    question: str = Field(
        min_length=3,
        max_length=5000
    )


@app.get("/")
def root():

    return {
        "name": "RootCause AI",
        "status": "online",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health():

    return {
        "status": "online",
        "backend": "FastAPI",
        "database": "SQLite",
        "workflow": "LangGraph",
        "vector_store": "Qdrant",
        "execution": "Single worker"
    }


@app.post(
    "/api/investigations",
    status_code=202
)
def create_job(request: InvestigationRequest):

    try:

        job_id = submit_investigation(
            error_log=request.error_log,
            environment=request.environment,
            technology=request.technology
        )

    except QueueFullError as error:

        raise HTTPException(
            status_code=429,
            detail=str(error)
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    return {
        "id": job_id,
        "status": "queued",
        "message": "Investigation submitted."
    }


@app.get("/api/investigations")
def history(
    limit: int = Query(
        default=100,
        ge=1,
        le=200
    )
):

    return get_history(limit)


@app.get("/api/investigations/{job_id}")
def investigation_details(job_id: str):

    investigation = get_investigation(
        job_id
    )

    if investigation is None:

        raise HTTPException(
            status_code=404,
            detail="Investigation not found."
        )

    return investigation


@app.patch(
    "/api/investigations/{job_id}/resolve"
)
def resolve_job(
    job_id: str,
    request: ResolutionRequest
):

    investigation = get_investigation(
        job_id
    )

    if investigation is None:

        raise HTTPException(
            status_code=404,
            detail="Investigation not found."
        )

    if investigation["status"] != "completed":

        raise HTTPException(
            status_code=409,
            detail="Investigation is not completed."
        )

    update_investigation(
        job_id,
        resolved=request.resolved
    )

    return {
        "id": job_id,
        "resolved": request.resolved
    }


@app.post(
    "/api/investigations/{job_id}/follow-up",
    status_code=202
)
def follow_up(
    job_id: str,
    request: FollowUpRequest
):

    previous = get_investigation(
        job_id
    )

    if previous is None:

        raise HTTPException(
            status_code=404,
            detail="Investigation not found."
        )

    if previous["status"] != "completed":

        raise HTTPException(
            status_code=409,
            detail="Complete the investigation first."
        )

    report = previous.get("report") or {}

    context = (
        "ORIGINAL ERROR:\n"
        + previous["error_log"][:12000]
        + "\n\nPREVIOUS FINDINGS:\n"
        + report.get("full_report", "")[:8000]
        + "\n\nUSER FOLLOW-UP:\n"
        + request.question
    )

    try:

        new_id = submit_investigation(
            error_log=context,
            environment=previous.get(
                "environment", ""
            ),
            technology=previous.get(
                "technology", "Auto Detect"
            ),
            parent_id=job_id
        )

    except QueueFullError as error:

        raise HTTPException(
            status_code=429,
            detail=str(error)
        )

    return {
        "id": new_id,
        "parent_id": job_id,
        "status": "queued"
    }


@app.delete("/api/investigations/{job_id}")
def remove_job(job_id: str):

    investigation = get_investigation(
        job_id
    )

    if investigation is None:

        raise HTTPException(
            status_code=404,
            detail="Investigation not found."
        )

    if not delete_investigation(job_id):

        raise HTTPException(
            status_code=409,
            detail="Cannot delete an active investigation."
        )

    return {
        "message": "Investigation deleted."
    }


@app.get("/api/analytics")
def analytics():

    return get_analytics()