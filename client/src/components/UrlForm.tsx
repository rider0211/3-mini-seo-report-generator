import { useState } from "react";
import { createReport, type Report } from "../api";

export default function UrlForm({ onCreated }: { onCreated: (r: Report) => void }) {
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null); setLoading(true);
        try {
            const r = await createReport(url);
            onCreated(r);
        } catch (e: any) {
            setError(e?.message || "Failed to create report");
        } finally { setLoading(false); }
    };

    return (
        <form onSubmit={submit} className="glass p-4 rounded-2xl flex gap-3 items-center">
            <input
                type="url"
                placeholder="https://yourbrand.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="flex-1 rounded-xl px-4 py-2 bg-white/5 border border-white/10 text-white placeholder:muted
                   focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
            />
            <button disabled={loading} className="btn-gradient whitespace-nowrap">
                {loading ? "Analyzing…" : "Generate Report"}
            </button>
        </form>
    );
}