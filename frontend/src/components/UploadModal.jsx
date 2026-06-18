import { useRef, useState } from "react";
import { UploadCloud, X, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import client from "../api/client";
import Spinner from "./Spinner";

export default function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  function handleFile(selected) {
    setError("");
    setResult(null);
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a .csv file");
      return;
    }
    setFile(selected);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await client.post("/tickets/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 relative shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-slate-900">Upload tickets</h2>
        <p className="text-sm text-slate-500 mt-1">
          CSV must include <code className="font-mono-data text-xs bg-slate-100 px-1 rounded">subject</code> and{" "}
          <code className="font-mono-data text-xs bg-slate-100 px-1 rounded">description</code> columns.
          Each row is analyzed automatically for sentiment, category, and priority.
        </p>

        {!result && (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`mt-5 border-2 border-dashed rounded-xl py-10 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                dragOver ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              {file ? (
                <>
                  <FileText className="w-7 h-7 text-indigo-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">{file.name}</p>
                  <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                </>
              ) : (
                <>
                  <UploadCloud className="w-7 h-7 text-slate-400 mb-2" />
                  <p className="text-sm font-medium text-slate-600">Drop CSV here or click to browse</p>
                  <p className="text-xs text-slate-400 mt-1">Max 500 rows · 5MB</p>
                </>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> {error}
              </p>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="mt-5 w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-indigo-700 transition-colors"
            >
              {uploading && <Spinner className="w-4 h-4" />}
              {uploading ? "Analyzing tickets with AI..." : "Upload & analyze"}
            </button>
          </>
        )}

        {result && (
          <div className="mt-5 bg-emerald-50 rounded-xl p-4 flex flex-col items-center text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
            <p className="text-sm font-semibold text-slate-800">{result.message}</p>
            {result.aiFailures > 0 && (
              <p className="text-xs text-slate-500 mt-1">
                {result.aiFailures} ticket(s) used fallback classification (AI call failed)
              </p>
            )}
            <button
              onClick={onClose}
              className="mt-4 w-full bg-slate-900 text-white rounded-lg py-2 text-sm font-semibold hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
