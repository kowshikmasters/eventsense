"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";
import { CITIES, CATEGORIES } from "@/lib/types";

export default function FilterSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [dateFrom, setDateFrom] = useState(searchParams.get("date_from") || "");
  const [dateTo, setDateTo] = useState(searchParams.get("date_to") || "");
  const [priceMax, setPriceMax] = useState(searchParams.get("price_max") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    const setOrDelete = (key: string, val: string) => {
      if (val) params.set(key, val);
      else params.delete(key);
    };
    setOrDelete("date_from", dateFrom);
    setOrDelete("date_to", dateTo);
    setOrDelete("price_max", priceMax);
    setOrDelete("city", city);
    setOrDelete("category", category);
    router.push(`/search?${params.toString()}`);
  }, [dateFrom, dateTo, priceMax, city, category, searchParams, router]);

  const clearAll = () => {
    const q = searchParams.get("q") || "";
    setDateFrom("");
    setDateTo("");
    setPriceMax("");
    setCity("");
    setCategory("");
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="w-full space-y-5 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Filters</h3>
        <button onClick={clearAll} className="text-xs text-violet-600 hover:underline">
          Clear all
        </button>
      </div>

      {/* Date range */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">Date Range</label>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
          className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      {/* Max price */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">Max Price ($)</label>
        <input type="number" min="0" step="10" value={priceMax}
          onChange={(e) => setPriceMax(e.target.value)} placeholder="No limit"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      {/* City */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">City</label>
        <select value={city} onChange={(e) => setCity(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-600">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </div>

      <button onClick={applyFilters}
        className="w-full rounded-lg bg-violet-600 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors">
        Apply Filters
      </button>
    </div>
  );
}
