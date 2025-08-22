import { useEffect, useState } from "react";
import { listReports, type Report } from "../api";

export default function HistoryList({
    refreshToken = 0,
    onPick,
}: {
    refreshToken?: number;
    onPick: (r: Report) => void;
}) {
    const [items, setItems] = useState<Report[]>([]);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        listReports({ limit: 50 }).then(setItems);
    }, [refreshToken]); // <- reload whenever a new report is created

    const filtered = items.filter((i) =>
        i.url.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
                <div className="font-medium">History</div>
                <input
                    className="rounded-xl px-3 py-2 bg-white/5 border border-white/10 text-white placeholder-white/40"
                    placeholder="Filter by URL"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>

            <div className="space-y-3">
                {filtered.map((i) => (
                    <button
                        key={i.id}
                        onClick={() => onPick(i)}
                        className="block w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                    >
                        <div className="text-sm">{i.url}</div>
                        <div className="text-xs text-white/50">
                            {new Date(i.created_at).toLocaleString()}
                        </div>
                    </button>
                ))}
                {!filtered.length && (
                    <div className="text-sm text-white/50">No history yet.</div>
                )}
            </div>
        </div>
    );
}
