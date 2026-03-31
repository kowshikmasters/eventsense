"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface SearchBarProps {
  initialQuery?: string;
  size?: "large" | "compact";
}

export default function SearchBar({ initialQuery = "", size = "large" }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const isLarge = size === "large";

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className={`flex items-center gap-2 rounded-full border border-slate-300 bg-white shadow-sm transition-shadow focus-within:shadow-md focus-within:border-violet-400 ${isLarge ? "px-6 py-4" : "px-4 py-2"}`}>
        <svg className={`text-slate-400 shrink-0 ${isLarge ? "h-6 w-6" : "h-5 w-5"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What are you in the mood for?"
          className={`flex-1 bg-transparent outline-none placeholder-slate-400 text-slate-900 ${isLarge ? "text-lg" : "text-base"}`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-full bg-violet-600 font-medium text-white transition-colors hover:bg-violet-700 ${isLarge ? "px-6 py-2 text-base" : "px-4 py-1.5 text-sm"}`}
        >
          Discover
        </button>
      </div>
      {isLarge && (
        <p className="mt-3 text-center text-sm text-slate-400">
          Try: &quot;chill outdoor music this weekend&quot; · &quot;comedy show under $40&quot; · &quot;family-friendly events near me&quot;
        </p>
      )}
    </form>
  );
}
