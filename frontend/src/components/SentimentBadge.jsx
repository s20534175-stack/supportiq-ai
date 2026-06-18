const SENTIMENT_STYLES = {
  Positive: { bg: "#f0fdf4", text: "#16a34a" },
  Neutral: { bg: "#f1f5f9", text: "#64748b" },
  Negative: { bg: "#fef2f2", text: "#dc2626" },
};

const SENTIMENT_ICON = {
  Positive: "▲",
  Neutral: "■",
  Negative: "▼",
};

export default function SentimentBadge({ sentiment, size = "md" }) {
  const style = SENTIMENT_STYLES[sentiment] || SENTIMENT_STYLES.Neutral;
  const padding = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${padding}`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      <span className="text-[9px]">{SENTIMENT_ICON[sentiment]}</span>
      {sentiment}
    </span>
  );
}

export { SENTIMENT_STYLES };
