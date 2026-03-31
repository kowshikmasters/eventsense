from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Event
from app.schemas import EventDetailResponse
from app.services.summary import generate_summary

router = APIRouter(prefix="/api", tags=["events"])


@router.get("/events/{event_id}", response_model=EventDetailResponse)
async def get_event(event_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Lazy AI summary generation: generate on first access, then cache
    if event.ai_summary is None:
        try:
            summary = await generate_summary(event)
            event.ai_summary = summary
            await db.commit()
            await db.refresh(event)
        except Exception:
            # If summary generation fails, return event without summary
            pass

    return event
