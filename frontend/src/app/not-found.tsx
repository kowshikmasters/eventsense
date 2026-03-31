import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <h1 className="mb-2 text-6xl font-bold text-slate-300">404</h1>
      <p className="mb-6 text-lg text-slate-500">This event doesn&apos;t exist or has been removed.</p>
      <Link href="/" className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700">
        Back to Home
      </Link>
    </div>
  );
}
