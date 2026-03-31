import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-slate-900">
            Event<span className="text-violet-600">Sense</span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-slate-400 hidden sm:block">
            AI-Powered Discovery
          </span>
        </div>
      </div>
    </nav>
  );
}
