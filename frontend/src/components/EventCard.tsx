import Link from "next/link";
import { EventResponse, CATEGORY_COLORS, CATEGORY_GRADIENTS, EventCategory } from "@/lib/types";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(min: number | null, max: number | null): string {
  if (min == null && max == null) return "Free";
  if (min != null && max != null) return `$${min} – $${max}`;
  if (min != null) return `From $${min}`;
  return `Up to $${max}`;
}

export default function EventCard({ event }: { event: EventResponse }) {
  const category = event.category as EventCategory;
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.other;
  const gradientClass = CATEGORY_GRADIENTS[category] || CATEGORY_GRADIENTS.other;

  return (
    <Link href={`/events/${event.id}`}>
      <div className="group cursor-pointer rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
        {/* Color banner (placeholder for image) */}
        <div className={`h-32 rounded-t-xl bg-gradient-to-br ${gradientClass} flex items-end p-4`}>
          {event.relevance_score != null && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {Math.round(event.relevance_score * 100)}% match
            </span>
          )}
        </div>

        <div className="p-4">
          <div className="mb-1 flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
              {event.category}
            </span>
            {event.subcategory && (
              <span className="text-xs text-slate-400">{event.subcategory}</span>
            )}
          </div>

          <h3 className="mb-1 text-base font-semibold text-slate-900 line-clamp-2 group-hover:text-violet-700 transition-colors">
            {event.title}
          </h3>

          {event.artist && (
            <p className="mb-1 text-sm text-slate-600">{event.artist}</p>
          )}

          <p className="mb-1 text-sm text-slate-500">
            {event.venue} · {event.city}
          </p>

          <p className="mb-3 text-sm text-slate-500">{formatDate(event.event_date)}</p>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              {formatPrice(event.price_min, event.price_max)}
            </span>
          </div>

          {event.tags && event.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {event.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
