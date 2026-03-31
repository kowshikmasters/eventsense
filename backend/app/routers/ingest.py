from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Event
from app.schemas import IngestRequest, IngestResponse
from app.services.embedding import generate_embedding

router = APIRouter(prefix="/api", tags=["ingest"])


@router.post("/ingest", response_model=IngestResponse)
async def ingest_events(request: IngestRequest, db: AsyncSession = Depends(get_db)):
    count = 0
    for event_data in request.events:
        # Build embedding input from key searchable fields
        embed_text = " ".join(filter(None, [
            event_data.title,
            event_data.artist,
            event_data.venue,
            event_data.city,
            event_data.category,
            event_data.subcategory,
            " ".join(event_data.tags) if event_data.tags else None,
            event_data.raw_description,
        ]))

        embedding, _ = await generate_embedding(embed_text)

        event = Event(
            title=event_data.title,
            artist=event_data.artist,
            venue=event_data.venue,
            city=event_data.city,
            region=event_data.region,
            country=event_data.country,
            category=event_data.category,
            subcategory=event_data.subcategory,
            event_date=event_data.event_date,
            price_min=event_data.price_min,
            price_max=event_data.price_max,
            currency=event_data.currency,
            latitude=event_data.latitude,
            longitude=event_data.longitude,
            raw_description=event_data.raw_description,
            image_url=event_data.image_url,
            tags=event_data.tags,
            embedding=embedding,
            locale=event_data.locale,
        )
        db.add(event)
        count += 1

    await db.commit()
    return IngestResponse(ingested=count, message=f"Successfully ingested {count} events")
