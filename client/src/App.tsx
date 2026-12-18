import { FormEvent, useEffect, useMemo, useState } from "react";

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
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [course, setCourse] = useState("CS301");
  const [present, setPresent] = useState("0");
  const [total, setTotal] = useState("0");

  const load = async (selectedCourse = courseFilter) => {
    try {
      setError(null);
      const url =
        selectedCourse === "ALL"
          ? `${API}/api/attendance`
          : `${API}/api/attendance?course=${encodeURIComponent(selectedCourse)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setRecords(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(courseFilter);
  }, [courseFilter]);

  const courses = useMemo(() => {
    const set = new Set(["CS301", "CS302", "MA301", ...records.map((r) => r.course)]);
    return Array.from(set);
  }, [records]);

  const mark = async (studentId: string, attended: boolean) => {
    setError(null);
    const res = await fetch(`${API}/api/attendance/${studentId}/mark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attended }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || `HTTP ${res.status}`);
      return;
    }
    const updated: RecordItem = await res.json();
    setRecords((prev) => prev.map((r) => (r.id === studentId ? updated : r)));
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch(`${API}/api/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        name,
        course,
        present: Number(present),
        total: Number(total),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error || `HTTP ${res.status}`);
      return;
    }
    setId("");
    setName("");
    setPresent("0");
    setTotal("0");
    await load(courseFilter);
  };

  const exportCsv = () => {
    const headers = ["ID", "Name", "Course", "Present", "Total", "Percentage"];
    const rows = records.map((r) => [
      r.id,
      `"${r.name.replace(/"/g, '""')}"`,
      r.course,
      r.present,
      r.total,
      r.percentage,
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-${courseFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const atRiskCount = records.filter((r) => r.percentage < 75).length;

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold">Student Attendance & Class Dashboard</h1>
            <p className="text-sm text-slate-600">
              Team: Saurabh Pal, Saumya Mishra, Saumya Rai, Shashank • 75% threshold
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded bg-white px-3 py-1.5 shadow-sm">
              Students: <strong>{records.length}</strong>
            </span>
            <span className="rounded bg-amber-100 px-3 py-1.5 text-amber-900">
              At Risk (&lt;75%): <strong>{atRiskCount}</strong>
            </span>
            <button
              onClick={exportCsv}
              className="rounded bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800"
            >
              Download CSV
            </button>
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
          <form onSubmit={handleAddStudent} className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-xs text-slate-600">ID</label>
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="S05"
                className="w-20 rounded border px-2 py-1.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student Name"
                className="w-44 rounded border px-2 py-1.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Course</label>
              <input
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="CS301"
                className="w-24 rounded border px-2 py-1.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Present</label>
              <input
                type="number"
                min={0}
                value={present}
                onChange={(e) => setPresent(e.target.value)}
                className="w-20 rounded border px-2 py-1.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Total</label>
              <input
                type="number"
                min={0}
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="w-20 rounded border px-2 py-1.5 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
            >
              Add Student
            </button>
          </form>

          <div>
            <label className="block text-xs text-slate-600">Filter Course</label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="rounded border bg-white px-3 py-1.5 text-sm"
            >
              <option value="ALL">ALL</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading && <p className="text-sm text-slate-500">Loading attendance...</p>}
        {error && (
          <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && (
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
