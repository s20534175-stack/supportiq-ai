import { Doughnut } from "react-chartjs-2";
import "./chartSetup";
import { PRIORITY_STYLES } from "../components/PriorityBadge";

export default function PriorityDoughnut({ data }) {
  const order = ["Urgent", "High", "Medium", "Low"];
  const labels = order.filter((l) => data?.[l] !== undefined);
  const values = labels.map((l) => data[l]);
  const colors = labels.map((l) => PRIORITY_STYLES[l]?.dot || "#64748b");

  if (labels.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-slate-400">
        No tickets yet
      </div>
    );
  }

  return (
    <Doughnut
      data={{
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 0 }],
      }}
      options={{
        cutout: "65%",
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } },
        },
        maintainAspectRatio: false,
      }}
    />
  );
}
