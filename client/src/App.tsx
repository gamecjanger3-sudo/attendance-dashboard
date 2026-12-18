import { useEffect, useState } from "react";

type RecordItem = {
  id: string;
  name: string;
  course: string;
  present: number;
  total: number;
  percentage: number;
};

const API = "http://localhost:4000";

export default function App() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setError(null);
      const res = await fetch(`${API}/api/attendance`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setRecords(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const mark = async (id: string, attended: boolean) => {
    const res = await fetch(`${API}/api/attendance/${id}/mark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attended }),
    });
    if (res.ok) {
      const updated: RecordItem = await res.json();
      setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  };

  const atRiskCount = records.filter((r) => r.percentage < 75).length;

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold">Student Attendance & Class Dashboard</h1>
            <p className="text-sm text-slate-600">Demo/synthetic dataset • 75% threshold indicator</p>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="rounded bg-white px-3 py-1.5 shadow-sm">
              Students: <strong>{records.length}</strong>
            </span>
            <span className="rounded bg-amber-100 px-3 py-1.5 text-amber-900">
              At Risk (&lt;75%): <strong>{atRiskCount}</strong>
            </span>
          </div>
        </header>

        {loading && <p className="text-sm text-slate-500">Loading attendance...</p>}
        {error && (
          <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            API error: {error} (is the backend running on port 4000?)
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Present / Total</th>
                  <th className="p-3">%</th>
                  <th className="p-3">Mark Class</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="p-3 font-mono">{r.id}</td>
                    <td className="p-3 font-medium">{r.name}</td>
                    <td className="p-3">{r.course}</td>
                    <td className="p-3">
                      {r.present} / {r.total}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          r.percentage < 75
                            ? "bg-red-100 text-red-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {r.percentage}%
                      </span>
                    </td>
                    <td className="flex gap-2 p-3">
                      <button
                        onClick={() => mark(r.id, true)}
                        className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white hover:bg-emerald-700"
                      >
                        Present
                      </button>
                      <button
                        onClick={() => mark(r.id, false)}
                        className="rounded bg-slate-200 px-2.5 py-1 text-xs text-slate-800 hover:bg-slate-300"
                      >
                        Absent
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
