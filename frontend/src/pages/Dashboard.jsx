import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Inbox, Flame, ThumbsDown, UploadCloud } from "lucide-react";
import client from "../api/client";
import Shell from "../components/Shell";
import StatCard from "../components/StatCard";
import UploadModal from "../components/UploadModal";
import Spinner from "../components/Spinner";
import PriorityBadge from "../components/PriorityBadge";
import SentimentBadge from "../components/SentimentBadge";
import SentimentPie from "../charts/SentimentPie";
import CategoryBar from "../charts/CategoryBar";
import PriorityDoughnut from "../charts/PriorityDoughnut";
import TimelineLine from "../charts/TimelineLine";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentUrgent, setRecentUrgent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, urgentRes] = await Promise.all([
        client.get("/analytics"),
        client.get("/tickets", { params: { priority: "Urgent", limit: 5, sortBy: "createdAt", order: "desc" } }),
      ]);
      setAnalytics(analyticsRes.data);
      setRecentUrgent(urgentRes.data.tickets);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <Shell>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time AI analysis of your customer support tickets.
            </p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="bg-indigo-600 text-white rounded-lg px-4 py-2.5 text-sm font-semibold flex items-center gap-2 hover:bg-indigo-700 transition-colors shrink-0"
          >
            <UploadCloud className="w-4 h-4" /> Upload tickets
          </button>
        </div>

        {loading || !analytics ? (
          <div className="flex items-center justify-center py-32 text-slate-400">
            <Spinner className="w-6 h-6" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <StatCard
                label="Total tickets"
                value={analytics.totalTickets}
                accent="#4f46e5"
                icon={Inbox}
                sublabel="All time"
              />
              <StatCard
                label="Urgent tickets"
                value={analytics.urgentCount}
                accent="#dc2626"
                icon={Flame}
                sublabel="Need attention now"
              />
              <StatCard
                label="Negative sentiment"
                value={analytics.negativeCount}
                accent="#ea580c"
                icon={ThumbsDown}
                sublabel="Unhappy customers"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              <ChartCard title="Sentiment breakdown">
                <SentimentPie data={analytics.sentiment} />
              </ChartCard>
              <ChartCard title="Tickets by category">
                <CategoryBar data={analytics.category} />
              </ChartCard>
              <ChartCard title="Priority distribution">
                <PriorityDoughnut data={analytics.priority} />
              </ChartCard>
              <ChartCard title="Ticket volume (last 30 days)">
                <TimelineLine data={analytics.timeline} />
              </ChartCard>
            </div>

            <div className="bg-white rounded-2xl border" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--color-border)" }}>
                <h2 className="font-bold text-slate-900 text-sm">Most recent urgent tickets</h2>
                <Link to="/tickets?priority=Urgent" className="text-xs font-semibold text-indigo-600 hover:underline">
                  View all
                </Link>
              </div>
              {recentUrgent.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-10">No urgent tickets right now.</p>
              ) : (
                <ul>
                  {recentUrgent.map((t) => (
                    <li key={t._id} className="border-b last:border-b-0" style={{ borderColor: "var(--color-border)" }}>
                      <Link
                        to={`/tickets/${t._id}`}
                        className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{t.subject}</p>
                          <p className="text-xs text-slate-400 truncate">{t.customerName}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-4">
                          <SentimentBadge sentiment={t.sentiment} size="sm" />
                          <PriorityBadge priority={t.priority} size="sm" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={loadData}
        />
      )}
    </Shell>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border p-5" style={{ borderColor: "var(--color-border)" }}>
      <h2 className="font-bold text-slate-900 text-sm mb-3">{title}</h2>
      <div style={{ height: 220 }}>{children}</div>
    </div>
  );
}
