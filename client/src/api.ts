export const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/** Keep this in sync with your FastAPI ReportOut */
export type Report = {
    id: number;
    url: string;
    created_at: string;
    title?: string;
    meta_title?: string;
    meta_description?: string;
    meta_robots?: string;
    canonical?: string;
    h1?: string;
    og_title?: string;
    og_description?: string;
    status_code?: number;
    load_time_ms?: number;
    title_length?: number;
    description_length?: number;
    checks?: Record<string, unknown>;
    ai_feedback?: string;
};

/** POST /api/reports/  -> creates + saves a new report */
export async function createReport(url: string): Promise<Report> {
    const res = await fetch(`${API}/api/reports/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
    });
    if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(`Failed to create report (${res.status}): ${msg || res.statusText}`);
    }
    return res.json();
}

/** GET /api/reports?url=&limit=  -> list history */
export async function listReports(params?: { url?: string; limit?: number }): Promise<Report[]> {
    const qs = new URLSearchParams();
    if (params?.url) qs.set("url", params.url);
    if (params?.limit) qs.set("limit", String(params.limit));
    const res = await fetch(`${API}/api/reports/?${qs.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch reports");
    return res.json();
}

/** GET /api/reports/{id} */
export async function getReport(id: number): Promise<Report> {
    const res = await fetch(`${API}/api/reports/${id}`);
    if (!res.ok) throw new Error("Failed to fetch report");
    return res.json();
}

/** GET /api/reports/compare?a=&b= */
export async function compareReports(a: number, b: number): Promise<{
    a: Report; b: Report; diff: Record<string, { a: unknown; b: unknown; same: boolean }>;
}> {
    const res = await fetch(`${API}/api/reports/compare?a=${a}&b=${b}`);
    if (!res.ok) throw new Error("Failed to compare reports");
    return res.json();
}

/** GET /api/reports/{id}/export.md  (server may return raw text or JSON) */
export async function exportMarkdown(id: number): Promise<{ filename: string; markdown: string }> {
    const res = await fetch(`${API}/api/reports/${id}/export.md`);
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return res.json();
    const markdown = await res.text();
    return { filename: `report-${id}.md`, markdown };
}
export type CompareResp = {
    a: Report;
    b: Report;
    diff: Record<string, { a: unknown; b: unknown; same: boolean }>;
};