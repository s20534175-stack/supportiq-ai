import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Trash2, Mail, User, Calendar } from "lucide-react";
import client from "../api/client";
import Shell from "../components/Shell";
import Spinner from "../components/Spinner";
import PriorityBadge, { PRIORITY_STYLES } from "../components/PriorityBadge";
import SentimentBadge from "../components/SentimentBadge";
import CategoryBadge from "../components/CategoryBadge";

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    client
      .get(`/tickets/${id}`)
      .then(({ data }) => {
        if (active) setTicket(data.ticket);
      })
      .catch(() => {
        if (active) setError("Ticket not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;
    await client.delete(`/tickets/${id}`);
    navigate("/tickets");
  }

  if (loading) {
    return (
      <Shell>
        <div className="flex items-center justify-center py-32 text-slate-400">
          <Spinner className="w-6 h-6" />
        </div>
      </Shell>
    );
  }

  if (error || !ticket) {
    return (
      <Shell>
        <div className="p-8 max-w-3xl mx-auto text-center py-24">
          <p className="text-slate-500">{error}</p>
          <Link to="/tickets" className="text-indigo-600 font-semibold text-sm hover:underline mt-2 inline-block">
            Back to tickets
          </Link>
        </div>
      </Shell>
    );
  }

  const accent = PRIORITY_STYLES[ticket.priority]?.dot || "#64748b";

  return (
    <Shell>
      <div className="p-8 max-w-3xl mx-auto">
        <button
          onClick={() => navigate("/tickets")}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to tickets
        </button>

        <div
          className="bg-white rounded-2xl border overflow-hidden"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="h-1.5" style={{ background: accent }} />

          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-xl font-bold text-slate-900">{ticket.subject}</h1>
              <button
                onClick={handleDelete}
                className="text-slate-300 hover:text-red-500 transition-colors shrink-0"
                aria-label="Delete ticket"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <SentimentBadge sentiment={ticket.sentiment} />
              <CategoryBadge category={ticket.category} />
              <PriorityBadge priority={ticket.priority} />
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 capitalize">
                {ticket.status}
              </span>
            </div>

            {ticket.aiSummary && (
              <div className="mt-5 bg-indigo-50 rounded-xl p-4">
                <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-1">AI summary</p>
                <p className="text-sm text-slate-700">{ticket.aiSummary}</p>
              </div>
            )}

            <div className="mt-5">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Description</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
            </div>

            <div className="mt-6 pt-5 border-t grid grid-cols-1 sm:grid-cols-3 gap-4" style={{ borderColor: "var(--color-border)" }}>
              <InfoRow icon={User} label="Customer" value={ticket.customerName} />
              <InfoRow icon={Mail} label="Email" value={ticket.customerEmail || "—"} />
              <InfoRow icon={Calendar} label="Created" value={new Date(ticket.createdAt).toLocaleDateString()} />
            </div>

            {ticket.aiError && (
              <p className="mt-4 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                This ticket's AI classification used fallback defaults because the analysis call failed during upload.
              </p>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-700 truncate">{value}</p>
      </div>
    </div>
  );
}
