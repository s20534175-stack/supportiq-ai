const CATEGORY_STYLES = {
  Billing: { bg: "#eef0fd", text: "#4338ca" },
  Technical: { bg: "#ecfeff", text: "#0e7490" },
  Account: { bg: "#faf5ff", text: "#7e22ce" },
  Product: { bg: "#fdf4ff", text: "#a21caf" },
  Shipping: { bg: "#fff7ed", text: "#c2410c" },
  General: { bg: "#f1f5f9", text: "#475569" },
};

export default function CategoryBadge({ category, size = "md" }) {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.General;
  const padding = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${padding}`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {category}
    </span>
  );
}

export { CATEGORY_STYLES };
