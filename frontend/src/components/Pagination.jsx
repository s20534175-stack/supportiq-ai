import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, total, onChange }) {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-5 py-3.5 border-t" style={{ borderColor: "var(--color-border)" }}>
      <p className="text-xs text-slate-400">
        Page <span className="font-mono-data">{page}</span> of{" "}
        <span className="font-mono-data">{pages}</span> · {total} tickets
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="w-8 h-8 flex items-center justify-center rounded-lg border disabled:opacity-40 hover:bg-slate-50 transition-colors"
          style={{ borderColor: "var(--color-border)" }}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4 text-slate-600" />
        </button>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="w-8 h-8 flex items-center justify-center rounded-lg border disabled:opacity-40 hover:bg-slate-50 transition-colors"
          style={{ borderColor: "var(--color-border)" }}
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </button>
      </div>
    </div>
  );
}
