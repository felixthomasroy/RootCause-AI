
import json
import re
from functools import lru_cache

from langchain_google_genai import ChatGoogleGenerativeAI

from config.settings import (
    GEMINI_MODEL,
    GOOGLE_API_KEY
)


@lru_cache(maxsize=1)
def get_llm():
    return ChatGoogleGenerativeAI(
        model=GEMINI_MODEL,
        google_api_key=GOOGLE_API_KEY,
        max_retries=2
    )


def ask_llm(prompt):
    response = get_llm().invoke(prompt)
    content = response.content

    if isinstance(content, str):
        return content

    return "\n".join(
        block.get("text", "")
        if isinstance(block, dict)
        else str(block)
        for block in content
    )


def ask_json(prompt):
    response = ask_llm(prompt).strip()

    response = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        response
    ).strip()

    try:
        result = json.loads(response)

        if isinstance(result, dict):
            return result

    except json.JSONDecodeError:
        pass

    return {}
