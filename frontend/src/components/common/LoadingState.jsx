import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading...', rows = 3 }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
        <span>{label}</span>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-4 animate-pulse rounded bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
