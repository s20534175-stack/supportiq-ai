import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Download, UploadCloud, Trash2, X } from "lucide-react";
import client from "../api/client";
import Shell from "../components/Shell";
import Spinner from "../components/Spinner";
import PriorityBadge from "../components/PriorityBadge";
import SentimentBadge from "../components/SentimentBadge";
import CategoryBadge from "../components/CategoryBadge";
import Pagination from "../components/Pagination";
import UploadModal from "../components/UploadModal";

const CATEGORIES = ["Billing", "Technical", "Account", "Product", "Shipping", "General"];
const PRIORITIES = ["Urgent", "High", "Medium", "Low"];
const SENTIMENTS = ["Positive", "Neutral", "Negative"];

export default function Tickets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const priority = searchParams.get("priority") || "";
  const sentiment = searchParams.get("sentiment") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const updateParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.set("page", "1");
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await client.get("/tickets", {
        params: { search, category, priority, sentiment, page, limit: 15 },
      });
      setTickets(data.tickets);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, sentiment, page]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParam("search", searchInput);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;
    await client.delete(`/tickets/${id}`);
    loadTickets();
  }

  async function handleExport() {
    const params = new URLSearchParams({ search, category, priority, sentiment });
    const res = await client.get(`/tickets/export?${params.toString()}`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = "supportiq-tickets-export.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  const hasFilters = category || priority || sentiment || search;

  return (
    <Shell>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Tickets</h1>
            <p className="text-sm text-slate-500 mt-1">Search, filter, and triage every ticket.</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleExport}
              className="bg-white border rounded-lg px-4 py-2.5 text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition-colors"
              style={{ borderColor: "var(--color-border)" }}
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button
              onClick={() => setShowUpload(true)}
              className="bg-indigo-600 text-white rounded-lg px-4 py-2.5 text-sm font-semibold flex items-center gap-2 hover:bg-indigo-700 transition-colors"
            >
              <UploadCloud className="w-4 h-4" /> Upload
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border" style={{ borderColor: "var(--color-border)" }}>
          <div className="p-4 flex flex-wrap items-center gap-2 border-b" style={{ borderColor: "var(--color-border)" }}>
            <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search subject, description, customer..."
                className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-shadow"
              />
            </form>

            <Select label="Category" value={category} options={CATEGORIES} onChange={(v) => updateParam("category", v)} />
            <Select label="Priority" value={priority} options={PRIORITIES} onChange={(v) => updateParam("priority", v)} />
            <Select label="Sentiment" value={sentiment} options={SENTIMENTS} onChange={(v) => updateParam("sentiment", v)} />

            {hasFilters && (
              <button
                onClick={() => {
                  setSearchInput("");
                  setSearchParams({});
                }}
                className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700 px-2"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400">
              <Spinner className="w-6 h-6" />
            </div>
          ) : tickets.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-16">
              No tickets found. {hasFilters ? "Try clearing your filters." : "Upload a CSV to get started."}
            </p>
          ) : (
            <div className="overflow-x-auto thin-scroll">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 uppercase tracking-wide">
                    <th className="px-5 py-3 font-semibold">Subject</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Sentiment</th>
                    <th className="px-5 py-3 font-semibold">Priority</th>
                    <th className="px-5 py-3 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr
                      key={t._id}
                      className="border-t hover:bg-slate-50 cursor-pointer transition-colors"
                      style={{ borderColor: "var(--color-border)" }}
                      onClick={() => navigate(`/tickets/${t._id}`)}
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-800 max-w-[260px] truncate">{t.subject}</td>
                      <td className="px-5 py-3.5 text-slate-500">{t.customerName}</td>
                      <td className="px-5 py-3.5">
                        <CategoryBadge category={t.category} size="sm" />
                      </td>
                      <td className="px-5 py-3.5">
                        <SentimentBadge sentiment={t.sentiment} size="sm" />
                      </td>
                      <td className="px-5 py-3.5">
                        <PriorityBadge priority={t.priority} size="sm" />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(t._id);
                          }}
                          className="text-slate-300 hover:text-red-500 transition-colors"
                          aria-label="Delete ticket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            onChange={(p) => updateParam("page", String(p))}
          />
        </div>
      </div>

      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} onSuccess={loadTickets} />
      )}
    </Shell>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 focus:border-indigo-400 outline-none bg-white"
    >
      <option value="">{label}: All</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
