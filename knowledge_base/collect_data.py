
import json
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

from knowledge_base.sources import SOURCES

OUTPUT = Path("data/raw/documents.json")


def collect_documents():
    documents = []

    headers = {
        "User-Agent": "RootCauseAI-Educational/1.0"
    }

    for technology, urls in SOURCES.items():
        for url in urls:
            try:
                print(f"Collecting: {technology} - {url}")

                response = requests.get(
                    url,
                    headers=headers,
                    timeout=30
                )
                response.raise_for_status()

                soup = BeautifulSoup(
                    response.text,
                    "html.parser"
                )

                for tag in soup([
                    "script", "style", "nav",
                    "footer", "header", "aside"
                ]):
                    tag.decompose()

                content = (
                    soup.find("main")
                    or soup.find("article")
                    or soup.body
                )

                if content is None:
                    continue

                text = content.get_text(
                    separator="\n",
                    strip=True
                )

                if len(text) < 300:
                    print("Skipped: insufficient content")
                    continue

                title = (
                    soup.title.get_text(strip=True)
                    if soup.title else technology
                )

                documents.append({
                    "technology": technology,
                    "title": title,
                    "source": response.url,
                    "text": text
                })

                print("Collected successfully")

            except requests.RequestException as error:
                print(f"Skipped: {error}")

            time.sleep(1)

    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    OUTPUT.write_text(
        json.dumps(
            documents,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print(f"\nTotal documents: {len(documents)}")

    return documents


if __name__ == "__main__":
    collect_documents()
