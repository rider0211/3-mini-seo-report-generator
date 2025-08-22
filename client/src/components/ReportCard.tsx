import { type Report, exportMarkdown } from "../api";

export default function ReportCard({ r }: { r: Report }) {
    const download = async () => {
        const { filename, markdown } = await exportMarkdown(r.id);
        const blob = new Blob([markdown], { type: "text/markdown" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
    };

    return (
        <div className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <div className="text-xs muted">{new Date(r.created_at).toLocaleString()}</div>
                    <h3 className="card-title break-all">{r.url}</h3>
                    <div className="text-sm text-zinc-400">Status {r.status_code} · {r.load_time_ms} ms</div>
                </div>
                <button onClick={download} className="btn-ghost">Export .md</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl p-4 bg-white/3 border border-white/10">
                    <h4 className="font-semibold mb-2">Metadata</h4>
                    <ul className="text-sm space-y-1">
                        <li><b>Title:</b> {r.title || "—"}</li>
                        <li><b>Description:</b> {r.meta_description || "—"}</li>
                        <li><b>Canonical:</b> {r.canonical || "—"}</li>
                        <li><b>Robots:</b> {r.meta_robots  || "—"}</li>
                    </ul>
                </div>
                <div className="rounded-xl p-4 bg-white/3 border border-white/10">
                    <h4 className="font-semibold mb-2">Checks</h4>
                    <div className="text-sm">
                        {r.checks && Object.entries(r.checks).map(([k, v]) => (
                            <div key={k} className="flex justify-between border-b border-white/10 last:border-0 py-1">
                                <span className="text-zinc-300">{k}</span>
                                <span className="text-zinc-100">{String(v)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="rounded-xl p-4 bg-white/3 border border-white/10">
                <h4 className="font-semibold mb-2">AI Suggestions</h4>
                <article
                    className="prose prose-invert prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: (r.ai_feedback || "").replace(/\n/g, "<br/>") }}
                />
            </div>
        </div>
    );
}
