from langgraph.graph import StateGraph, START, END

from agents.state import InvestigationState
from agents.analyzer import analyze_error
from agents.retriever import retrieve_documents
from agents.validator import validate_evidence
from agents.researcher import research_web
from agents.diagnosis import (
    diagnose_error,
    review_diagnosis
)


def route_investigation(state):
    if state.get("sufficient", False):
        return "diagnosis"

    return "research"


def build_workflow():
    graph = StateGraph(InvestigationState)

    graph.add_node("analysis", analyze_error)
    graph.add_node("retrieval", retrieve_documents)
    graph.add_node("validation", validate_evidence)
    graph.add_node("research", research_web)
    graph.add_node("diagnosis", diagnose_error)
    graph.add_node("review", review_diagnosis)

    graph.add_edge(START, "analysis")
    graph.add_edge("analysis", "retrieval")
    graph.add_edge("retrieval", "validation")

    graph.add_conditional_edges(
        "validation",
        route_investigation,
        {
            "diagnosis": "diagnosis",
            "research": "research"
        }
    )

    graph.add_edge("research", "diagnosis")
    graph.add_edge("diagnosis", "review")
    graph.add_edge("review", END)

    return graph.compile()


workflow = build_workflow()


def investigate(
    error_log,
    environment="",
    progress_callback=None
):
    if not error_log.strip():
        raise ValueError(
            "Error log cannot be empty."
        )

    initial_state = {
        "error_log": error_log,
        "environment": environment,
        "evidence": [],
        "trace": [],
        "web_used": False
    }

    # Preserve original terminal functionality.
    if progress_callback is None:
        return workflow.invoke(initial_state)

    final_state = initial_state.copy()

    progress_callback(
        "analysis",
        "running"
    )

    for update in workflow.stream(
        initial_state,
        stream_mode="updates"
    ):
        for node, values in update.items():

            if not isinstance(values, dict):
                continue

            final_state.update(values)

            progress_callback(
                node,
                "completed"
            )

            if node == "analysis":
                progress_callback(
                    "retrieval",
                    "running"
                )

            elif node == "retrieval":
                progress_callback(
                    "validation",
                    "running"
                )

            elif node == "validation":

                if final_state.get(
                    "sufficient",
                    False
                ):
                    progress_callback(
                        "research",
                        "skipped"
                    )

                    progress_callback(
                        "diagnosis",
                        "running"
                    )

                else:
                    progress_callback(
                        "research",
                        "running"
                    )

            elif node == "research":
                progress_callback(
                    "diagnosis",
                    "running"
                )

            elif node == "diagnosis":
                progress_callback(
                    "review",
                    "running"
                )

    return final_state