import { useState } from "react";
import HistoryList from "./components/HistoryList";
import CompareView from "./components/CompareView";
import ReportCard from "./components/ReportCard";
import UrlForm from "./components/UrlForm";
import type { Report } from "./api";

export default function App() {
  const [latest, setLatest] = useState<Report | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <UrlForm
          onCreated={(r) => {
            setLatest(r);
            setRefreshToken((n) => n + 1); // <- trigger children to reload
          }}
        />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Latest Report</h2>
          {latest ? (
            <ReportCard r={latest} />
          ) : (
            <div className="text-sm muted">No report yet. Generate one above.</div>
          )}
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-semibold mb-3">History</h2>
            <HistoryList refreshToken={refreshToken} onPick={(r) => setLatest(r)} />
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-3">Compare</h2>
            <CompareView refreshToken={refreshToken} latestId={latest?.id} />
          </div>
        </section>
      </div>
    </div>
  );
}
