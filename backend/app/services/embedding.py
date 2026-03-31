import asyncio
import time
import httpx
from app.config import settings

EMBED_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-embedding-001:embedContent"
)


async def generate_embedding(text: str) -> tuple[list[float], float]:
    """
    Generate a 3072-dim embedding using Google gemini-embedding-001 via REST.
    Returns (embedding_vector, elapsed_time_ms).
    """
    start = time.perf_counter()
    await asyncio.sleep(0.6)  # stay under 100 RPM free tier
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            EMBED_URL,
            params={"key": settings.gemini_api_key},
            json={"content": {"parts": [{"text": text.strip()}]}},
        )
        response.raise_for_status()
    elapsed_ms = (time.perf_counter() - start) * 1000
    values = response.json()["embedding"]["values"]
    return values, elapsed_ms
