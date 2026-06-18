import { Bar } from "react-chartjs-2";
import "./chartSetup";
import { CATEGORY_STYLES } from "../components/CategoryBadge";

export default function CategoryBar({ data }) {
  const labels = Object.keys(data || {});
  const values = labels.map((l) => data[l]);
  const colors = labels.map((l) => CATEGORY_STYLES[l]?.text || "#475569");

  if (labels.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-slate-400">
        No tickets yet
      </div>
    );
  }

  return (
    <Bar
      data={{
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            borderRadius: 6,
            maxBarThickness: 36,
          },
        ],
      }}
      options={{
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0 } },
        },
        maintainAspectRatio: false,
      }}
    />
  );
}
