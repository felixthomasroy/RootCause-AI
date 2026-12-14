import re

from agents.diagnosis import extract_citations
from utils.security import sanitize_log


def extract_sections(report):

    sections = {}

    pattern = re.compile(
        r"^##\s+(.+?)\s*$",
        re.MULTILINE
    )

    matches = list(pattern.finditer(report))

    for index, match in enumerate(matches):

        start = match.end()

        end = (
            matches[index + 1].start()
            if index + 1 < len(matches)
            else len(report)
        )

        heading = match.group(1).strip()

        sections[heading] = report[start:end].strip()

    return sections


def extract_root_causes(section):

    causes = []

    pattern = re.compile(
        r"^###\s+(?:\d+[.)]\s*)?(.+?)\s*$",
        re.MULTILINE
    )

    matches = list(pattern.finditer(section))

    for index, match in enumerate(matches):

        start = match.end()

        end = (
            matches[index + 1].start()
            if index + 1 < len(matches)
            else len(section)
        )

        content = section[start:end].strip()

        confidence = re.search(
            r"\*\*Confidence:\*\*\s*"
            r"(High|Medium|Low)",
            content,
            re.IGNORECASE
        )

        explanation = re.search(
            r"\*\*Explanation:\*\*\s*(.*?)"
            r"(?=\*\*Evidence:\*\*|$)",
            content,
            re.DOTALL
        )

        causes.append({
            "rank": index + 1,
            "title": match.group(1).strip(),
            "confidence": (
                confidence.group(1).title()
                if confidence
                else "Unspecified"
            ),
            "explanation": (
                explanation.group(1).strip()
                if explanation
                else content
            ),
            "citations": extract_citations(content),
            "markdown": content
        })

    return causes


def process_report(result):

    report = sanitize_log(
        result.get("final_report", "")
    )

    sections = extract_sections(report)

    root_cause_section = sections.get(
        "Ranked Possible Root Causes",
        ""
    )

    causes = extract_root_causes(
        root_cause_section
    )

    cited_ids = set(
        extract_citations(report)
    )

    evidence = []

    for item in result.get("evidence", []):

        evidence.append({
            "id": item.get("id", ""),
            "title": sanitize_log(
                item.get("title", "Untitled source")
            ),
            "source": sanitize_log(
                item.get("source", "")
            ),
            "text": sanitize_log(
                item.get("text", "")
            ),
            "technology": item.get("technology", ""),
            "score": item.get("score"),
            "type": item.get("type", ""),
            "cited": item.get("id") in cited_ids
        })

    return {
        "summary": sections.get(
            "Error Summary", ""
        ),

        "root_causes": causes,

        "root_causes_markdown": root_cause_section,

        "solution": sections.get(
            "Recommended Solution", ""
        ),

        "verification": sections.get(
            "Verification Steps", ""
        ),

        "additional_information": sections.get(
            "Additional Information Required", ""
        ),

        "evidence": evidence,

        "full_report": report,

        "trace": [
            sanitize_log(item)
            for item in result.get("trace", [])
        ],

        "web_used": bool(
            result.get("web_used", False)
        ),

        "evidence_count": len(evidence),

        "cited_count": sum(
            item["cited"]
            for item in evidence
        )
    }