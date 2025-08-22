import type { Report } from "../api";

export default function ChecksTable({ r }: { r: Report }) {
    const c = r.checks || {};
    const row = (label: string, value: any, ok: boolean | undefined = undefined) => (
        <tr key={label} className="border-b last:border-0">
            <td className="py-2 pr-4 font-medium">{label}</td>
            <td className="py-2">{String(value)}</td>
            <td className="py-2">{ok === undefined ? "" : ok ? "✅" : "❌"}</td>
        </tr>
    );
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="text-left text-gray-500">
                    <th>Check</th><th>Value</th><th>OK</th>
                </tr>
            </thead>
            <tbody>
                {row("Title present", c.title_present, c.title_present)}
                {row("Title length", c.title_length, c.title_length_ok)}
                {row("Description present", c.meta_description_present, c.meta_description_present)}
                {row("Description length", c.meta_description_length, c.meta_description_length_ok)}
                {row("Robots present", c.robots_present, c.robots_present)}
                {row("Canonical present", c.canonical_present, c.canonical_present)}
                {row("Has H1", c.has_h1, c.has_h1)}
            </tbody>
        </table>
    );
}