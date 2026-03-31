from datetime import date, datetime
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict


class SearchFilters(BaseModel):
    date_from: date | None = None
    date_to: date | None = None
    price_min: float | None = None
    price_max: float | None = None
    city: str | None = None
    category: str | None = None
    radius_km: float | None = None
    latitude: float | None = None
    longitude: float | None = None


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)
    filters: SearchFilters | None = None
    limit: int = Field(default=20, ge=1, le=50)
    offset: int = Field(default=0, ge=0)


class EventResponse(BaseModel):
    id: UUID
    title: str
    artist: str | None = None
    venue: str
    city: str
    region: str | None = None
    country: str
    category: str
    subcategory: str | None = None
    event_date: datetime
    price_min: float | None = None
    price_max: float | None = None
    currency: str
    latitude: float | None = None
    longitude: float | None = None
    image_url: str | None = None
    ai_summary: str | None = None
    tags: list[str] | None = None
    relevance_score: float | None = None

    model_config = ConfigDict(from_attributes=True)


class EventDetailResponse(EventResponse):
    raw_description: str | None = None


class SearchResponse(BaseModel):
    results: list[EventResponse]
    total: int
    query_embedding_time_ms: float
    search_time_ms: float


class IngestEvent(BaseModel):
    title: str
    artist: str | None = None
    venue: str
    city: str
    region: str | None = None
    country: str = "US"
    category: str
    subcategory: str | None = None
    event_date: datetime
    price_min: float | None = None
    price_max: float | None = None
    currency: str = "USD"
    latitude: float | None = None
    longitude: float | None = None
    raw_description: str | None = None
    image_url: str | None = None
    tags: list[str] | None = None
    locale: str = "en"


class IngestRequest(BaseModel):
    events: list[IngestEvent]


class IngestResponse(BaseModel):
    ingested: int
    message: str
