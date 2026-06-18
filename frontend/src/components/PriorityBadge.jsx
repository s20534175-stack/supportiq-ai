const PRIORITY_STYLES = {
  Urgent: { bg: "#fef2f2", text: "#dc2626", dot: "#dc2626" },
  High: { bg: "#fff7ed", text: "#ea580c", dot: "#ea580c" },
  Medium: { bg: "#fffbeb", text: "#b45309", dot: "#d97706" },
  Low: { bg: "#f1f5f9", text: "#475569", dot: "#64748b" },
};

export default function PriorityBadge({ priority, size = "md" }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Low;
  const padding = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${padding}`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.dot }} />
      {priority}
    </span>
  );
}

export { PRIORITY_STYLES };
