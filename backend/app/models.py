import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ARRAY, Numeric, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase
from pgvector.sqlalchemy import Vector


class Base(DeclarativeBase):
    pass


class Event(Base):
    __tablename__ = "events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(Text, nullable=False)
    artist = Column(Text, nullable=True)
    venue = Column(Text, nullable=False)
    city = Column(Text, nullable=False)
    region = Column(Text, nullable=True)
    country = Column(Text, nullable=False, default="US")
    category = Column(Text, nullable=False)
    subcategory = Column(Text, nullable=True)
    event_date = Column(DateTime(timezone=True), nullable=False)
    price_min = Column(Numeric(10, 2), nullable=True)
    price_max = Column(Numeric(10, 2), nullable=True)
    currency = Column(Text, default="USD")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    raw_description = Column(Text, nullable=True)
    ai_summary = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)
    tags = Column(ARRAY(Text), nullable=True)
    embedding = Column(Vector(3072), nullable=True)
    locale = Column(Text, default="en")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
