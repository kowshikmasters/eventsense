export default function LoadingSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 h-32 rounded-lg bg-slate-200" />
          <div className="mb-2 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mb-2 h-4 w-1/2 rounded bg-slate-200" />
          <div className="mb-3 h-4 w-1/3 rounded bg-slate-200" />
          <div className="flex gap-2">
            <div className="h-6 w-16 rounded-full bg-slate-200" />
            <div className="h-6 w-12 rounded-full bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
