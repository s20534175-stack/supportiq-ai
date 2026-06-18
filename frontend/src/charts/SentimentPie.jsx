import { Pie } from "react-chartjs-2";
import "./chartSetup";
import { SENTIMENT_STYLES } from "../components/SentimentBadge";

export default function SentimentPie({ data }) {
  const labels = Object.keys(data || {});
  const values = labels.map((l) => data[l]);
  const colors = labels.map((l) => SENTIMENT_STYLES[l]?.text || "#64748b");

  if (labels.length === 0) {
    return <EmptyState />;
  }

  return (
    <Pie
      data={{
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 0 }],
      }}
      options={{
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } },
        },
        maintainAspectRatio: false,
      }}
    />
  );
}

function EmptyState() {
  return (
    <div className="h-full flex items-center justify-center text-sm text-slate-400">
      No tickets yet
    </div>
  );
}
