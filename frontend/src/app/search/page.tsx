"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { searchEvents } from "@/lib/api";
import { SearchResponse, SearchFilters } from "@/lib/types";
import SearchBar from "@/components/SearchBar";
import EventCard from "@/components/EventCard";
import FilterSidebar from "@/components/FilterSidebar";
import LoadingSkeleton from "@/components/LoadingSkeleton";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) return;

    const filters: SearchFilters = {};
    const dateFrom = searchParams.get("date_from");
    const dateTo = searchParams.get("date_to");
    const priceMax = searchParams.get("price_max");
    const city = searchParams.get("city");
    const category = searchParams.get("category");

    if (dateFrom) filters.date_from = dateFrom;
    if (dateTo) filters.date_to = dateTo;
    if (priceMax) filters.price_max = parseFloat(priceMax);
    if (city) filters.city = city;
    if (category) filters.category = category;

    setLoading(true);
    setError(null);

    searchEvents({
      query,
      filters: Object.keys(filters).length > 0 ? filters : undefined,
      limit: 20,
    })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [query, searchParams]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Search bar (compact) */}
      <div className="mb-8">
        <SearchBar initialQuery={query} size="compact" />
      </div>

      {!query && (
        <p className="text-center text-slate-400">Enter a search to discover events.</p>
      )}

      {query && (
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar */}
          <aside className="w-full shrink-0 lg:w-64">
            <FilterSidebar />
          </aside>

          {/* Results */}
          <div className="flex-1">
            {loading && <LoadingSkeleton count={6} />}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {data && !loading && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {data.total} events found in{" "}
                    {Math.round(data.query_embedding_time_ms + data.search_time_ms)}ms
                  </p>
                </div>

                {data.results.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-lg text-slate-400">No events match your vibe.</p>
                    <p className="text-sm text-slate-400">Try a different search?</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {data.results.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingSkeleton count={6} />}>
      <SearchContent />
    </Suspense>
  );
}
