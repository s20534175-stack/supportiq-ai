import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Radio, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function Register() {
  const { register, authLoading, authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "" });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await register(form);
    if (ok) navigate("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--color-ink)" }}>
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Radio className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-white font-extrabold text-lg tracking-tight">SupportIQ AI</span>
        </div>

        <div className="bg-white rounded-2xl p-7 shadow-xl">
          <h1 className="text-xl font-bold text-slate-900">Create your account</h1>
          <p className="text-sm text-slate-500 mt-1">Start triaging support tickets with AI.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Full name" value={form.name} onChange={(v) => update("name", v)} placeholder="Santhosh Kumar" />
            <Field label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} placeholder="you@company.com" />
            <Field label="Company (optional)" value={form.company} onChange={(v) => update("company", v)} placeholder="Acme Inc." required={false} />
            <Field label="Password" type="password" value={form.password} onChange={(v) => update("password", v)} placeholder="At least 6 characters" />

            {authError && (
              <p className="text-sm text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" /> {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              {authLoading && <Spinner className="w-4 h-4" />}
              {authLoading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-sm text-slate-500 text-center mt-5">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, placeholder, required = true }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-shadow"
      />
    </label>
  );
}
