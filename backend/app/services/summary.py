import anthropic
from app.config import settings
from app.models import Event

client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

SYSTEM_PROMPT = (
    "You write short, engaging event descriptions for a ticket marketplace. "
    "Your tone is enthusiastic but genuine — like a knowledgeable friend recommending something. "
    "Write exactly 2-3 sentences. Never include price or date — those are shown separately in the UI. "
    "Focus on what makes this event worth attending."
)


async def generate_summary(event: Event) -> str:
    """Generate a fan-friendly event description using Claude."""
    tags_str = ", ".join(event.tags) if event.tags else "none"

    user_message = (
        f"Event: {event.title}\n"
        f"Artist/Performer: {event.artist or 'N/A'}\n"
        f"Venue: {event.venue}, {event.city}\n"
        f"Category: {event.category}\n"
        f"Subcategory: {event.subcategory or 'N/A'}\n"
        f"Tags: {tags_str}\n"
        f"Venue description: {event.raw_description or 'Not available'}"
    )

    message = await client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=300,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}]
    )
    return message.content[0].text
