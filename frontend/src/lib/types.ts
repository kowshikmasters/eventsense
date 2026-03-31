export interface SearchFilters {
  date_from?: string;
  date_to?: string;
  price_min?: number;
  price_max?: number;
  city?: string;
  category?: string;
  radius_km?: number;
  latitude?: number;
  longitude?: number;
}

export interface SearchRequest {
  query: string;
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
}

export interface EventResponse {
  id: string;
  title: string;
  artist: string | null;
  venue: string;
  city: string;
  region: string | null;
  country: string;
  category: string;
  subcategory: string | null;
  event_date: string;
  price_min: number | null;
  price_max: number | null;
  currency: string;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  ai_summary: string | null;
  tags: string[] | null;
  relevance_score: number | null;
  raw_description?: string | null;
}

export interface SearchResponse {
  results: EventResponse[];
  total: number;
  query_embedding_time_ms: number;
  search_time_ms: number;
}

export type EventCategory = "music" | "sports" | "comedy" | "theater" | "festival" | "other";

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  music: "bg-violet-100 text-violet-800",
  sports: "bg-emerald-100 text-emerald-800",
  comedy: "bg-amber-100 text-amber-800",
  theater: "bg-rose-100 text-rose-800",
  festival: "bg-cyan-100 text-cyan-800",
  other: "bg-slate-100 text-slate-800",
};

export const CATEGORY_GRADIENTS: Record<EventCategory, string> = {
  music: "from-violet-500 to-purple-600",
  sports: "from-emerald-500 to-green-600",
  comedy: "from-amber-500 to-yellow-600",
  theater: "from-rose-500 to-pink-600",
  festival: "from-cyan-500 to-teal-600",
  other: "from-slate-500 to-gray-600",
};

export const CITIES = ["New York", "Los Angeles", "Chicago", "Austin", "Nashville"] as const;
export const CATEGORIES: EventCategory[] = ["music", "sports", "comedy", "theater", "festival", "other"];
