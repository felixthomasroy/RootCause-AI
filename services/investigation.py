import time
import uuid
import logging

from concurrent.futures import ThreadPoolExecutor
from threading import BoundedSemaphore

from agents.workflow import investigate
from utils.security import sanitize_log
from services.report import process_report

from storage.database import (
    create_investigation,
    update_investigation
)


logger = logging.getLogger(__name__)


AGENTS = [
    "analysis",
    "retrieval",
    "validation",
    "research",
    "diagnosis",
    "review"
]


# Run only one investigation at a time.
executor = ThreadPoolExecutor(
    max_workers=1
)

# Maximum of five running or queued jobs.
capacity = BoundedSemaphore(5)


class QueueFullError(Exception):
    pass


def run_investigation(
    job_id,
    error_log,
    environment
):

    start = time.perf_counter()

    progress = {
        agent: "pending"
        for agent in AGENTS
    }

    def progress_callback(agent, status):

        progress[agent] = status

        update_investigation(
            job_id,
            progress=progress
        )

    try:

        update_investigation(
            job_id,
            status="running"
        )

        result = investigate(
            error_log,
            environment,
            progress_callback=progress_callback
        )

        report = process_report(result)

        if not report["full_report"].strip():
            raise RuntimeError(
                "The investigation returned an empty report."
            )

        duration = round(
            time.perf_counter() - start,
            2
        )

        update_investigation(
            job_id,
            status="completed",
            report=report,
            duration=duration,
            progress=progress,
            evidence_count=report["evidence_count"],
            web_used=report["web_used"]
        )

    except Exception as error:

        for agent in progress:

            if progress[agent] == "running":
                progress[agent] = "failed"

        error_text = str(error).lower()

        if (
            "429" in error_text
            or "resource_exhausted" in error_text
            or "rate limit" in error_text
        ):

            message = (
                "AI service rate limit reached. "
                "Please wait and try again."
            )

        else:

            message = (
                "Investigation failed. "
                "Check the backend configuration "
                "and try again."
            )

        logger.error(
            "Investigation %s failed: %s",
            job_id,
            type(error).__name__
        )

        update_investigation(
            job_id,
            status="failed",
            progress=progress,
            error_message=message,
            duration=round(
                time.perf_counter() - start,
                2
            )
        )

    finally:

        capacity.release()


def submit_investigation(
    error_log,
    environment="",
    technology="Auto Detect",
    parent_id=None
):

    error_log = sanitize_log(error_log)

    environment = sanitize_log(environment)

    technology = sanitize_log(technology)

    if not error_log.strip():
        raise ValueError(
            "Error log cannot be empty."
        )

    if not capacity.acquire(blocking=False):
        raise QueueFullError(
            "Investigation queue is full."
        )

    job_id = str(uuid.uuid4())

    progress = {
        agent: "pending"
        for agent in AGENTS
    }

    try:

        create_investigation(
            job_id=job_id,
            error_log=error_log,
            environment=environment,
            technology=technology,
            progress=progress,
            parent_id=parent_id
        )

        combined_environment = (
            f"Technology: {technology}\n"
            f"{environment}"
        )

        executor.submit(
            run_investigation,
            job_id,
            error_log,
            combined_environment
        )

    except Exception:

        capacity.release()
        raise

    return job_id