import time
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas import SearchRequest
from app.services.embedding import generate_embedding


async def search_events(request: SearchRequest, db: AsyncSession) -> dict:
    """
    Semantic search: embed the query, then run a single SQL query combining
    pgvector cosine similarity with hard filters.
    Returns dict with keys: results, total, query_embedding_time_ms, search_time_ms.
    """
    # Step 1: Embed the user query
    search_text = request.query
    embedding, embedding_time_ms = await generate_embedding(search_text)

    # Step 2: Build parameterized SQL
    # pgvector <=> operator = cosine distance. Lower = more similar.
    # relevance_score = 1 - distance (so higher = more similar).
    where_clauses = []
    params = {
        "query_embedding": str(embedding),
        "limit_val": request.limit,
        "offset_val": request.offset,
    }

    filters = request.filters
    if filters:
        if filters.date_from:
            where_clauses.append("event_date >= :date_from")
            params["date_from"] = str(filters.date_from)
        if filters.date_to:
            where_clauses.append("event_date <= :date_to")
            params["date_to"] = str(filters.date_to)
        if filters.price_min is not None:
            where_clauses.append("price_max >= :price_min")
            params["price_min"] = filters.price_min
        if filters.price_max is not None:
            where_clauses.append("price_min <= :price_max")
            params["price_max"] = filters.price_max
        if filters.city:
            where_clauses.append("LOWER(city) = LOWER(:city)")
            params["city"] = filters.city
        if filters.category:
            where_clauses.append("LOWER(category) = LOWER(:category)")
            params["category"] = filters.category
        if filters.radius_km and filters.latitude and filters.longitude:
            where_clauses.append(
                "sqrt(pow(latitude - :lat, 2) + pow(longitude - :lng, 2)) * 111 < :radius"
            )
            params["lat"] = filters.latitude
            params["lng"] = filters.longitude
            params["radius"] = filters.radius_km

    # Require that embedding is not null
    base_where = "WHERE embedding IS NOT NULL" + (" AND " + " AND ".join(where_clauses) if where_clauses else "")

    search_sql = text(f"""
        SELECT *,
               1 - (embedding <=> :query_embedding) AS relevance_score
        FROM events
        {base_where}
        ORDER BY embedding <=> :query_embedding
        LIMIT :limit_val OFFSET :offset_val
    """)

    count_sql = text(f"""
        SELECT COUNT(*) FROM events {base_where}
    """)

    # Step 3: Execute
    search_start = time.perf_counter()
    result = await db.execute(search_sql, params)
    rows = result.mappings().all()

    count_result = await db.execute(count_sql, params)
    total = count_result.scalar()

    search_time_ms = (time.perf_counter() - search_start) * 1000

    return {
        "results": rows,
        "total": total,
        "query_embedding_time_ms": round(embedding_time_ms, 2),
        "search_time_ms": round(search_time_ms, 2),
    }
