import SearchBar from "@/components/SearchBar";
import EventCard from "@/components/EventCard";
import { getFeaturedEvents } from "@/lib/api";
import { EventResponse } from "@/lib/types";

export default async function Home() {
  let featured: EventResponse[] = [];
  try {
    featured = await getFeaturedEvents();
  } catch {
    // Backend might not be running — render without featured
  }

  return (
    <div>
      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-4 pb-16 pt-24 sm:pt-32">
        <h1 className="mb-4 text-center text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Discover events you&apos;ll actually{" "}
          <span className="text-violet-600">love</span>
        </h1>
        <p className="mb-8 max-w-lg text-center text-lg text-slate-500">
          Tell us what you&apos;re in the mood for. Our AI finds the perfect match.
        </p>
        <SearchBar size="large" />
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <h2 className="mb-6 text-xl font-semibold text-slate-900">Featured Events</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
