import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 4000;

const dataDir = path.join(__dirname, "..", "data");
const dataFile = path.join(dataDir, "attendance.json");

app.use(cors());
app.use(express.json());

type StudentRecord = {
  id: string;
  name: string;
  course: string;
  present: number;
  total: number;
};

const defaultRecords: StudentRecord[] = [
  { id: "S01", name: "Saurabh Pal", course: "CS301", present: 22, total: 25 },
  { id: "S02", name: "Saumya Mishra", course: "CS301", present: 17, total: 25 },
  { id: "S03", name: "Saumya Rai", course: "CS302", present: 24, total: 25 },
  { id: "S04", name: "Shashank", course: "MA301", present: 18, total: 25 }
];

function loadRecords(): StudentRecord[] {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultRecords, null, 2), "utf8");
    return [...defaultRecords];
  }
  try {
    const raw = fs.readFileSync(dataFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...defaultRecords];
  } catch {
    return [...defaultRecords];
  }
}

function saveRecords(records: StudentRecord[]) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(records, null, 2), "utf8");
}

function withPercentage(r: StudentRecord) {
  const percentage = r.total > 0 ? Number(((r.present / r.total) * 100).toFixed(1)) : 0;
  return { ...r, percentage };
}

let records: StudentRecord[] = loadRecords();

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/attendance", (req, res) => {
  const course = typeof req.query.course === "string" ? req.query.course.trim() : "";
  const filtered = course && course !== "ALL"
    ? records.filter((r) => r.course.toUpperCase() === course.toUpperCase())
    : records;
  res.json(filtered.map(withPercentage));
});

app.post("/api/attendance", (req, res) => {
  const id = String(req.body?.id ?? "").trim().toUpperCase();
  const name = String(req.body?.name ?? "").trim();
  const course = String(req.body?.course ?? "").trim().toUpperCase();
  const present = Number(req.body?.present ?? 0);
  const total = Number(req.body?.total ?? 0);

  if (!id || !name || !course) {
    return res.status(400).json({ error: "id, name, and course are required" });
  }
  if (!Number.isFinite(present) || !Number.isFinite(total) || present < 0 || total < 0 || present > total) {
    return res.status(400).json({ error: "Invalid present/total counts" });
  }
  if (records.some((r) => r.id.toUpperCase() === id)) {
    return res.status(409).json({ error: "Student ID already exists" });
  }

  const created: StudentRecord = { id, name, course, present, total };
  records.push(created);
  saveRecords(records);
  res.status(201).json(withPercentage(created));
});

app.post("/api/attendance/:id/mark", (req, res) => {
  const id = req.params.id.toUpperCase();
  const record = records.find((r) => r.id.toUpperCase() === id);
  if (!record) return res.status(404).json({ error: "Student not found" });

  const attended = Boolean(req.body?.attended);
  record.total += 1;
  if (attended) record.present += 1;

  saveRecords(records);
  res.json(withPercentage(record));
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
