export default function StatCard({ label, value, accent, sublabel, icon: Icon }) {
  return (
    <div
      className="bg-white rounded-2xl border p-5 flex items-start justify-between"
      style={{ borderColor: "var(--color-border)", borderLeftWidth: 4, borderLeftColor: accent || "var(--color-accent)" }}
    >
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-extrabold text-slate-900 mt-1 font-mono-data">{value}</p>
        {sublabel && <p className="text-xs text-slate-400 mt-1">{sublabel}</p>}
      </div>
      {Icon && (
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: `${accent}1A` }}
        >
          <Icon className="w-4 h-4" style={{ color: accent }} strokeWidth={2.2} />
        </div>
      )}
    </div>
  );
}
