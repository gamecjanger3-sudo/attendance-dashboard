import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const records = [
  { id: "S01", name: "Aarav Sharma", course: "CS301", present: 22, total: 25 },
  { id: "S02", name: "Priya Verma", course: "CS301", present: 17, total: 25 },
  { id: "S03", name: "Rohan Gupta", course: "CS301", present: 24, total: 25 }
];

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/attendance", (req, res) => {
  const course = typeof req.query.course === "string" ? req.query.course : undefined;
  const data = records.map((r) => ({
    ...r,
    percentage: Number(((r.present / r.total) * 100).toFixed(1))
  }));
  res.json(course ? data.filter((d) => d.course === course) : data);
});

app.post("/api/attendance/:id/mark", (req, res) => {
  const record = records.find((r) => r.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Student not found" });

  const attended = Boolean(req.body?.attended);
  record.total += 1;
  if (attended) record.present += 1;

  res.json({
    ...record,
    percentage: Number(((record.present / record.total) * 100).toFixed(1))
  });
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
