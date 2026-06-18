import { Line } from "react-chartjs-2";
import "./chartSetup";

export default function TimelineLine({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-slate-400">
        No tickets yet
      </div>
    );
  }

  const labels = data.map((d) =>
    new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })
  );
  const values = data.map((d) => d.count);

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            data: values,
            borderColor: "#4f46e5",
            backgroundColor: "rgba(79, 70, 229, 0.08)",
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: "#4f46e5",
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
