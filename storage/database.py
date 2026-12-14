import sqlite3
import json

from pathlib import Path
from contextlib import contextmanager
from datetime import datetime, timezone


DB_PATH = Path(__file__).resolve().parent / "rootcause.db"


def now():
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def connection():
    conn = sqlite3.connect(
        DB_PATH,
        timeout=30
    )

    conn.row_factory = sqlite3.Row

    try:
        yield conn
        conn.commit()

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def init_db():

    with connection() as conn:

        conn.execute("PRAGMA journal_mode=WAL")

        conn.execute("""
            CREATE TABLE IF NOT EXISTS investigations (
                id TEXT PRIMARY KEY,
                error_log TEXT NOT NULL,
                environment TEXT,
                technology TEXT,
                status TEXT DEFAULT 'queued',
                progress TEXT,
                report TEXT,
                duration REAL DEFAULT 0,
                evidence_count INTEGER DEFAULT 0,
                web_used INTEGER DEFAULT 0,
                resolved INTEGER DEFAULT 0,
                parent_id TEXT,
                error_message TEXT,
                created_at TEXT,
                updated_at TEXT
            )
        """)

        # Interrupted jobs cannot resume automatically.
        conn.execute("""
            UPDATE investigations
            SET status = 'failed',
                error_message = 'Investigation interrupted by server restart',
                updated_at = ?
            WHERE status IN ('queued', 'running')
        """, (now(),))


def create_investigation(
    job_id,
    error_log,
    environment,
    technology,
    progress,
    parent_id=None
):

    with connection() as conn:

        conn.execute("""
            INSERT INTO investigations (
                id,
                error_log,
                environment,
                technology,
                status,
                progress,
                parent_id,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            job_id,
            error_log,
            environment,
            technology,
            "queued",
            json.dumps(progress),
            parent_id,
            now(),
            now()
        ))


def update_investigation(job_id, **fields):

    allowed = {
        "status",
        "progress",
        "report",
        "duration",
        "evidence_count",
        "web_used",
        "resolved",
        "error_message"
    }

    fields = {
        key: value
        for key, value in fields.items()
        if key in allowed
    }

    if not fields:
        return

    for key in ("progress", "report"):

        if key in fields:
            fields[key] = json.dumps(
                fields[key],
                ensure_ascii=False,
                default=str
            )

    fields["updated_at"] = now()

    assignments = ", ".join(
        f"{key} = ?"
        for key in fields
    )

    values = list(fields.values())
    values.append(job_id)

    with connection() as conn:

        conn.execute(
            f"""
            UPDATE investigations
            SET {assignments}
            WHERE id = ?
            """,
            values
        )


def deserialize(row):

    if row is None:
        return None

    item = dict(row)

    for key in ("progress", "report"):

        if item.get(key):
            item[key] = json.loads(item[key])

    item["resolved"] = bool(item["resolved"])
    item["web_used"] = bool(item["web_used"])

    return item


def get_investigation(job_id):

    with connection() as conn:

        row = conn.execute("""
            SELECT *
            FROM investigations
            WHERE id = ?
        """, (job_id,)).fetchone()

    return deserialize(row)


def get_history(limit=100):

    with connection() as conn:

        rows = conn.execute("""
            SELECT
                id,
                error_log,
                environment,
                technology,
                status,
                duration,
                evidence_count,
                web_used,
                resolved,
                created_at,
                updated_at
            FROM investigations
            ORDER BY created_at DESC
            LIMIT ?
        """, (limit,)).fetchall()

    return [dict(row) for row in rows]


def delete_investigation(job_id):

    with connection() as conn:

        result = conn.execute("""
            DELETE FROM investigations
            WHERE id = ?
            AND status NOT IN ('queued', 'running')
        """, (job_id,))

        return result.rowcount > 0


def get_analytics():

    with connection() as conn:

        summary = conn.execute("""
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'completed'
                    THEN 1 ELSE 0 END) AS completed,
                SUM(CASE WHEN status = 'failed'
                    THEN 1 ELSE 0 END) AS failed,
                SUM(resolved) AS resolved,
                SUM(web_used) AS web_searches,
                AVG(CASE WHEN status = 'completed'
                    THEN duration END) AS average_duration,
                SUM(evidence_count) AS total_evidence
            FROM investigations
        """).fetchone()

        technologies = conn.execute("""
            SELECT
                technology AS name,
                COUNT(*) AS count
            FROM investigations
            GROUP BY technology
            ORDER BY count DESC
        """).fetchall()

    result = {
        key: value if value is not None else 0
        for key, value in dict(summary).items()
    }

    result["average_duration"] = round(
        result["average_duration"],
        2
    )

    result["technologies"] = [
        dict(row) for row in technologies
    ]

    return result