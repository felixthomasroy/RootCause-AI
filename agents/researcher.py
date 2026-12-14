
from tavily import TavilyClient

from config.settings import TAVILY_API_KEY
from utils.security import redact_secrets


DOMAINS = [
    "docs.python.org",
    "docs.flutter.dev",
    "api.flutter.dev",
    "nodejs.org",
    "postgresql.org",
    "prisma.io",
    "github.com",
    "stackoverflow.com"
]


def research_web(state):
    evidence = list(state.get("evidence", []))

    try:
        client = TavilyClient(
            api_key=TAVILY_API_KEY
        )

        response = client.search(
            query=redact_secrets(state["query"]),
            search_depth="basic",
            max_results=5,
            include_domains=DOMAINS
        )

        results = response.get("results", [])

        for index, result in enumerate(results, 1):
            evidence.append({
                "id": f"W{index}",
                "title": result.get("title", ""),
                "source": result.get("url", ""),
                "text": result.get("content", ""),
                "score": result.get("score", 0),
                "type": "web"
            })

        return {
            "evidence": evidence,
            "web_used": True,
            "trace": state.get("trace", []) + [
                f"Web research returned {len(results)} results"
            ]
        }

    except Exception as error:
        return {
            "web_used": True,
            "research_error": type(error).__name__,
            "trace": state.get("trace", []) + [
                "Web research failed; using local evidence"
            ]
        }
