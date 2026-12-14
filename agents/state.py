
from typing import TypedDict


class InvestigationState(TypedDict, total=False):
    error_log: str
    environment: str
    analysis: dict
    query: str
    evidence: list
    sufficient: bool
    validation_reason: str
    web_used: bool
    research_error: str
    diagnosis: str
    final_report: str
    trace: list
