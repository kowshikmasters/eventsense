"""
Seed script — generates synthetic events using Claude, embeds them via OpenAI,
and inserts into the database.

Run from backend/ directory:
    python -m app.utils.seed
"""

import asyncio
import json
import anthropic
from datetime import datetime, timezone
from app.config import settings
from app.database import engine, async_session
from app.models import Base, Event
from app.services.embedding import generate_embedding
from sqlalchemy import select, func, text

NUM_EVENTS = 200

CITIES = {
    "New York": {"region": "NY", "lat": 40.7128, "lng": -74.0060},
    "Los Angeles": {"region": "CA", "lat": 34.0522, "lng": -118.2437},
    "Chicago": {"region": "IL", "lat": 41.8781, "lng": -87.6298},
    "Austin": {"region": "TX", "lat": 30.2672, "lng": -97.7431},
    "Nashville": {"region": "TN", "lat": 36.1627, "lng": -86.7816},
}

PROMPT = """Generate exactly {batch_size} fictional but realistic live events as a JSON array.

Requirements:
- Spread across these cities: New York, Los Angeles, Chicago, Austin, Nashville
- Categories: music, sports, comedy, theater, festival, other
- Dates: between {date_from} and {date_to} (ISO 8601 format with timezone, e.g. "2026-05-15T19:30:00Z")
- Realistic venue names for each city (do NOT use real trademarked venue names — make up plausible ones)
- Realistic but fictional artist/performer names
- Price ranges: music $25-$250, sports $30-$300, comedy $20-$80, theater $40-$200, festival $50-$400
- Each event gets 2-5 tags from: outdoor, indoor, family-friendly, nightlife, intimate, large-venue, standing, seated, food-drinks, all-ages, 21+, accessible, vip-available
- Include a raw_description field: 1-2 sentences from the venue's perspective about the event
- Vary the subcategories: for music use rock, hip-hop, jazz, electronic, country, indie, pop, classical; for sports use basketball, baseball, soccer, hockey, boxing; for comedy use standup, improv, sketch; for theater use musical, drama, one-person-show

Return ONLY a valid JSON array. No markdown fences. No preamble. Each object must have exactly these fields:
{{
    "title": "string",
    "artist": "string or null",
    "venue": "string",
    "city": "string (exact match: New York, Los Angeles, Chicago, Austin, Nashville)",
    "category": "string",
    "subcategory": "string or null",
    "event_date": "ISO 8601 datetime string",
    "price_min": number,
    "price_max": number,
    "raw_description": "string",
    "tags": ["string"],
    "image_url": null
}}"""


async def generate_batch(client: anthropic.AsyncAnthropic, batch_size: int, date_from: str, date_to: str) -> list[dict]:
    """Generate a batch of synthetic events using Claude."""
    message = await client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=8192,
        messages=[{
            "role": "user",
            "content": PROMPT.format(
                batch_size=batch_size,
                date_from=date_from,
                date_to=date_to,
            )
        }]
    )
    raw = message.content[0].text.strip()
    # Strip markdown fences if Claude adds them despite instructions
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[1]
    if raw.endswith("```"):
        raw = raw.rsplit("```", 1)[0]
    return json.loads(raw)


async def main():
    # Ensure tables exist
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.create_all)

    # Check if already seeded
    async with async_session() as db:
        count_result = await db.execute(select(func.count()).select_from(Event))
        existing = count_result.scalar()
        if existing >= NUM_EVENTS:
            print(f"Database already has {existing} events. Skipping seed.")
            return
        elif existing > 0:
            print(f"Database has {existing} events (incomplete). Re-seeding missing events...")

    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    # Generate in batches of 20 to avoid hitting max_tokens limit
    batch_size = 20
    num_batches = NUM_EVENTS // batch_size
    all_events = []

    date_from = "2026-04-01T00:00:00Z"
    date_to = "2026-07-01T00:00:00Z"

    for i in range(num_batches):
        print(f"Generating batch {i+1}/{num_batches}...")
        try:
            batch = await generate_batch(client, batch_size, date_from, date_to)
            all_events.extend(batch)
            print(f"  Got {len(batch)} events")
        except Exception as e:
            print(f"  Batch {i+1} failed: {e}. Continuing...")

    print(f"\nTotal events generated: {len(all_events)}")
    print("Generating embeddings and inserting into database...")

    async with async_session() as db:
        for idx, event_data in enumerate(all_events):
            city_name = event_data["city"]
            city_info = CITIES.get(city_name, {"region": None, "lat": None, "lng": None})

            # Build embedding text
            embed_parts = [
                event_data["title"],
                event_data.get("artist"),
                event_data["venue"],
                event_data["city"],
                event_data["category"],
                event_data.get("subcategory"),
            ]
            if event_data.get("tags"):
                embed_parts.append(" ".join(event_data["tags"]))
            if event_data.get("raw_description"):
                embed_parts.append(event_data["raw_description"])
            embed_text = " ".join(filter(None, embed_parts))

            try:
                embedding, elapsed = await generate_embedding(embed_text)
            except Exception as e:
                print(f"  Embedding failed for event {idx}: {e}. Skipping.")
                continue

            event = Event(
                title=event_data["title"],
                artist=event_data.get("artist"),
                venue=event_data["venue"],
                city=city_name,
                region=city_info["region"],
                country="US",
                category=event_data["category"],
                subcategory=event_data.get("subcategory"),
                event_date=datetime.fromisoformat(event_data["event_date"].replace("Z", "+00:00")),
                price_min=event_data.get("price_min"),
                price_max=event_data.get("price_max"),
                currency="USD",
                latitude=city_info["lat"],
                longitude=city_info["lng"],
                raw_description=event_data.get("raw_description"),
                image_url=event_data.get("image_url"),
                tags=event_data.get("tags"),
                embedding=embedding,
                locale="en",
            )
            db.add(event)

            if (idx + 1) % 20 == 0:
                print(f"  Inserted {idx + 1}/{len(all_events)} events...")

        await db.commit()

    # Final count
    async with async_session() as db:
        count_result = await db.execute(select(func.count()).select_from(Event))
        final_count = count_result.scalar()
        print(f"\nDone. Total events in database: {final_count}")


if __name__ == "__main__":
    asyncio.run(main())
