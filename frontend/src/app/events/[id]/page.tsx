import { getEvent } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CATEGORY_COLORS, CATEGORY_GRADIENTS, EventCategory } from "@/lib/types";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const event = await getEvent(id);
    return {
      title: `${event.title} — EventSense`,
      description: event.ai_summary || `${event.title} at ${event.venue}, ${event.city}`,
    };
  } catch {
    return { title: "Event Not Found — EventSense" };
  }
}

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function formatPrice(min: number | null, max: number | null): string {
  if (min == null && max == null) return "Free";
  if (min != null && max != null && min === max) return `$${min}`;
  if (min != null && max != null) return `$${min} – $${max}`;
  if (min != null) return `From $${min}`;
  return `Up to $${max}`;
}

export default async function EventPage({ params }: Props) {
  const { id } = await params;
  let event;
  try {
    event = await getEvent(id);
  } catch {
    notFound();
  }

  const category = event.category as EventCategory;
  const gradientClass = CATEGORY_GRADIENTS[category] || CATEGORY_GRADIENTS.other;
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.other;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/search" className="mb-6 inline-flex items-center gap-1 text-sm text-violet-600 hover:underline">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to results
      </Link>

      {/* Banner */}
      <div className={`mb-6 h-48 rounded-2xl bg-gradient-to-br ${gradientClass} flex items-end p-6`}>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${colorClass}`}>
          {event.category}{event.subcategory ? ` · ${event.subcategory}` : ""}
        </span>
      </div>

      {/* Title */}
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{event.title}</h1>
      {event.artist && (
        <p className="mb-4 text-lg text-slate-600">{event.artist}</p>
      )}

      {/* Details grid */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-1 text-xs font-medium uppercase text-slate-400">When</p>
          <p className="text-sm font-medium text-slate-900">{formatFullDate(event.event_date)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-1 text-xs font-medium uppercase text-slate-400">Where</p>
          <p className="text-sm font-medium text-slate-900">{event.venue}</p>
          <p className="text-sm text-slate-500">{event.city}{event.region ? `, ${event.region}` : ""}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-1 text-xs font-medium uppercase text-slate-400">Price</p>
          <p className="text-sm font-medium text-slate-900">{formatPrice(event.price_min, event.price_max)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-1 text-xs font-medium uppercase text-slate-400">Category</p>
          <p className="text-sm font-medium text-slate-900 capitalize">{event.category}{event.subcategory ? ` — ${event.subcategory}` : ""}</p>
        </div>
      </div>

      {/* AI Summary */}
      {event.ai_summary && (
        <div className="mb-6 rounded-xl border border-violet-200 bg-violet-50 p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-500">
            ✨ AI-Generated Preview
          </p>
          <p className="text-base leading-relaxed text-slate-700 italic">
            {event.ai_summary}
          </p>
        </div>
      )}

      {/* Tags */}
      {event.tags && event.tags.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Tags</p>
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Raw description */}
      {event.raw_description && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Venue Notes</p>
          <p className="text-sm leading-relaxed text-slate-600">{event.raw_description}</p>
        </div>
      )}
    </div>
  );
}
