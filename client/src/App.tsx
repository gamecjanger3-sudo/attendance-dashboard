import { useEffect, useMemo, useState, type FormEvent } from "react";

type RecordItem = {
  id: string;
  name: string;
  course: string;
  present: number;
  total: number;
  percentage: number;
};

const API = "http://localhost:4000";

const TEAM = [
  { name: "Saurabh Pal", role: "Setup & Backend API" },
  { name: "Saumya Mishra", role: "Persistence & Validation" },
  { name: "Saumya Rai", role: "UI & Course Filtering" },
  { name: "Shashank", role: "CSV Export & Testing" },
];

export default function App() {
  const [view, setView] = useState<"home" | "dashboard">("home");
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
    if (view === "dashboard") {
      load(courseFilter);
    }
  }, [courseFilter, view]);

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

  const handleAddStudent = async (e: FormEvent<HTMLFormElement>) => {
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

  if (view === "home") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-950 via-slate-950 to-slate-950 text-slate-100 flex flex-col">
        <header className="border-b border-blue-900/60 bg-slate-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-extrabold tracking-wider text-white shadow">
                UPTTI
              </div>
              <div>
                <p className="text-sm font-bold leading-tight text-white">UPTTI, Kanpur</p>
                <p className="text-xs text-blue-200/70">
                  Department of Computer Science &amp; Engineering
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200 sm:inline">
                Team SparkS
              </span>
              <button
                onClick={() => setView("dashboard")}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
              >
                Open Attendance
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-800/70 bg-blue-950/70 px-3.5 py-1.5 text-xs text-blue-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              AKTU B.Tech CSE • 2nd Year Mini Project • 2026–2027
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Student Attendance &amp;{" "}
              <span className="bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
                Class Dashboard
              </span>
            </h1>

            <p className="text-base leading-relaxed text-blue-100/80 sm:text-lg">
              A full-stack academic attendance portal built by{" "}
              <strong className="text-white">Team SparkS</strong> for tracking subject-wise
              attendance, flagging students below the 75% threshold, persisting records, and
              exporting CSV reports.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setView("dashboard")}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/60 transition hover:bg-blue-500"
              >
                Open Attendance Dashboard →
              </button>
              <a
                href="#team"
                className="rounded-xl border border-blue-800/70 bg-blue-950/60 px-5 py-3 text-sm font-medium text-blue-100 transition hover:bg-blue-900/60"
              >
                Meet Team SparkS
              </a>
            </div>
          </div>

          <section className="mt-16 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-900/60 bg-blue-950/45 p-5">
              <h3 className="font-semibold text-white">Real-Time Tracking</h3>
              <p className="mt-1 text-sm text-blue-200/70">
                Mark Present/Absent per lecture and auto-recalculate percentages with 75% at-risk
                alerts.
              </p>
            </div>
            <div className="rounded-xl border border-blue-900/60 bg-blue-950/45 p-5">
              <h3 className="font-semibold text-white">JSON Persistence</h3>
              <p className="mt-1 text-sm text-blue-200/70">
                Updates save directly to the backend data store so records survive server restarts.
              </p>
            </div>
            <div className="rounded-xl border border-blue-900/60 bg-blue-950/45 p-5">
              <h3 className="font-semibold text-white">Course Filter &amp; CSV</h3>
              <p className="mt-1 text-sm text-blue-200/70">
                Filter records by course code and download clean CSV sheets for submission proof.
              </p>
            </div>
          </section>

          <section id="team" className="mt-16">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Team SparkS</h2>
              <span className="text-xs text-blue-200/70">UPTTI, Kanpur • CSE</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM.map((member) => (
                <div
                  key={member.name}
                  className="rounded-xl border border-blue-900/60 bg-blue-950/45 p-4"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/20 text-sm font-bold text-blue-200">
                    {member.name.charAt(0)}
                  </div>
                  <p className="font-semibold text-white">{member.name}</p>
                  <p className="text-xs text-blue-200/70">{member.role}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        <footer className="border-t border-blue-900/60 py-5 text-center text-xs text-blue-200/60">
          UPTTI, Kanpur • Department of Computer Science &amp; Engineering • Built by Team SparkS
          (Demo/Synthetic Data)
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-950 via-blue-900/90 to-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-800/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-extrabold tracking-wider text-white shadow">
              UPTTI
            </div>
            <button
              onClick={() => setView("home")}
              className="rounded-lg border border-blue-700/80 bg-blue-950/70 px-3 py-1.5 text-xs font-medium text-blue-100 hover:bg-blue-900"
            >
              ← Home
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">
                Student Attendance &amp; Class Dashboard
              </h1>
              <p className="text-sm text-blue-200/75">
                UPTTI, Kanpur • Team SparkS • 75% threshold
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-lg border border-blue-700/70 bg-blue-950/70 px-3 py-1.5 text-blue-100">
              Students: <strong>{records.length}</strong>
            </span>
            <span className="rounded-lg border border-amber-400/30 bg-amber-500/20 px-3 py-1.5 text-amber-200">
              At Risk (&lt;75%): <strong>{atRiskCount}</strong>
            </span>
            <button
              onClick={exportCsv}
              className="rounded-lg bg-blue-500 px-3.5 py-1.5 font-medium text-white transition hover:bg-blue-400"
            >
              Download CSV
            </button>
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-blue-800/70 bg-blue-950/60 p-4 shadow-lg backdrop-blur">
          <form onSubmit={handleAddStudent} className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-xs text-blue-200/80">ID</label>
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="S05"
                className="w-20 rounded-lg border border-blue-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-blue-200/80">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student Name"
                className="w-44 rounded-lg border border-blue-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-blue-200/80">Course</label>
              <input
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="CS301"
                className="w-24 rounded-lg border border-blue-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-blue-200/80">Present</label>
              <input
                type="number"
                min={0}
                value={present}
                onChange={(e) => setPresent(e.target.value)}
                className="w-20 rounded-lg border border-blue-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-blue-200/80">Total</label>
              <input
                type="number"
                min={0}
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="w-20 rounded-lg border border-blue-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-blue-500"
            >
              Add Student
            </button>
          </form>

          <div>
            <label className="block text-xs text-blue-200/80">Filter Course</label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="rounded-lg border border-blue-700/80 bg-slate-950/80 px-3 py-1.5 text-sm text-white focus:border-blue-400 focus:outline-none"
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

        {loading && <p className="text-sm text-blue-200/80">Loading attendance...</p>}
        {error && (
          <div className="rounded-lg border border-red-400/50 bg-red-950/70 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {!loading && (
          <div className="overflow-x-auto rounded-xl border border-blue-800/70 bg-blue-950/55 shadow-lg backdrop-blur">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-blue-800/70 bg-blue-900/50 text-blue-100">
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
                  <tr key={r.id} className="border-b border-blue-900/50 last:border-0 hover:bg-blue-900/25">
                    <td className="p-3 font-mono text-blue-200">{r.id}</td>
                    <td className="p-3 font-medium text-white">{r.name}</td>
                    <td className="p-3 text-blue-100/90">{r.course}</td>
                    <td className="p-3 text-blue-100/90">
                      {r.present} / {r.total}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          r.percentage < 75
                            ? "bg-red-500/20 text-red-200 border border-red-400/40"
                            : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                        }`}
                      >
                        {r.percentage}%
                      </span>
                    </td>
                    <td className="flex gap-2 p-3">
                      <button
                        onClick={() => mark(r.id, true)}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-500"
                      >
                        Present
                      </button>
                      <button
                        onClick={() => mark(r.id, false)}
                        className="rounded-md border border-blue-700/80 bg-blue-900/60 px-2.5 py-1 text-xs font-medium text-blue-100 transition hover:bg-blue-800"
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
