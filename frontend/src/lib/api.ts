import { SearchRequest, SearchResponse, EventResponse } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function searchEvents(request: SearchRequest): Promise<SearchResponse> {
  const res = await fetch(`${API_BASE}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Search failed (${res.status}): ${error}`);
  }
  return res.json();
}

export async function getEvent(id: string): Promise<EventResponse> {
  const res = await fetch(`${API_BASE}/api/events/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error("Event not found");
    const error = await res.text();
    throw new Error(`Failed to fetch event (${res.status}): ${error}`);
  }
  return res.json();
}

export async function getFeaturedEvents(): Promise<EventResponse[]> {
  // Fetch a broad search with no specific query to get upcoming events
  const res = await searchEvents({ query: "popular events", limit: 6 });
  return res.results;
}
