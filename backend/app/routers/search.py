from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import SearchRequest, SearchResponse, EventResponse
from app.services.search import search_events

router = APIRouter(prefix="/api", tags=["search"])


@router.post("/search", response_model=SearchResponse)
async def search(request: SearchRequest, db: AsyncSession = Depends(get_db)):
    result = await search_events(request, db)

    events = [
        EventResponse(
            id=row["id"],
            title=row["title"],
            artist=row["artist"],
            venue=row["venue"],
            city=row["city"],
            region=row["region"],
            country=row["country"],
            category=row["category"],
            subcategory=row["subcategory"],
            event_date=row["event_date"],
            price_min=float(row["price_min"]) if row["price_min"] else None,
            price_max=float(row["price_max"]) if row["price_max"] else None,
            currency=row["currency"],
            latitude=row["latitude"],
            longitude=row["longitude"],
            image_url=row["image_url"],
            ai_summary=row["ai_summary"],
            tags=row["tags"],
            relevance_score=round(float(row["relevance_score"]), 4) if row["relevance_score"] else None,
        )
        for row in result["results"]
    ]

    return SearchResponse(
        results=events,
        total=result["total"],
        query_embedding_time_ms=result["query_embedding_time_ms"],
        search_time_ms=result["search_time_ms"],
    )
