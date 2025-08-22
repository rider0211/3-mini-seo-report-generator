import { useEffect, useMemo, useState } from "react";
import { listReports, compareReports, type Report, type CompareResp } from "../api";
import SimpleSelect from "./SimpleSelect";

type DiffRow = CompareResp["diff"][string];

export default function CompareView({ refreshToken = 0, latestId }: { refreshToken?: number; latestId?: number }) {
    const [items, setItems] = useState<Report[]>([]);
    const [aId, setAId] = useState<number | undefined>();
    const [bId, setBId] = useState<number | undefined>();
    const [data, setData] = useState<CompareResp | null>(null);

    useEffect(() => {
        listReports({ limit: 50 }).then(setItems);    // <- re-fetch list
    }, [refreshToken]);

    useEffect(() => {
        if (latestId) setAId((v) => v ?? latestId);
    }, [latestId]);

    useEffect(() => {
        if (aId && bId) compareReports(aId, bId).then(setData);
        else setData(null);
    }, [aId, bId]);

    const rows = useMemo(() => {
        if (!data) return [] as [string, DiffRow][];
        return Object.entries(data.diff) as [string, DiffRow][];
    }, [data]);

    return (
        <div className="glass rounded-2xl p-5 space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
                <SimpleSelect
                    placeholder="Select Report A"
                    value={aId ?? ""}
                    onChange={(v) => setAId(v ? Number(v) : undefined)}
                    options={items.map((i) => ({
                        value: i.id,
                        label: `#${i.id} · ${new Date(i.created_at).toLocaleString()} · ${i.url}`,
                    }))}
                />

                <SimpleSelect
                    placeholder="Select Report B"
                    value={bId ?? ""}
                    onChange={(v) => setBId(v ? Number(v) : undefined)}
                    options={items.map((i) => ({
                        value: i.id,
                        label: `#${i.id} · ${new Date(i.created_at).toLocaleString()} · ${i.url}`,
                    }))}
                />
            </div>

            {data ? (
                <div className="overflow-auto rounded-xl border border-white/10">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="bg-white/5 text-left">
                                <th className="px-3 py-2">Field</th>
                                <th className="px-3 py-2">A</th>
                                <th className="px-3 py-2">B</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(([field, v]) => (
                                <tr key={field} className={`border-t border-white/10 ${v.same ? "" : "bg-white/5"}`}>
                                    <td className="px-3 py-2 text-zinc-300">{field}</td>
                                    <td className="px-3 py-2">{renderCell(v.a)}</td>
                                    <td className="px-3 py-2">{renderCell(v.b)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-sm muted">Pick two reports to compare.</div>
            )}
        </div>
    );
}

function renderCell(val: unknown) {
    if (val == null) return "—";
    if (typeof val === "object") return <pre className="whitespace-pre-wrap">{JSON.stringify(val, null, 2)}</pre>;
    return String(val);
}
