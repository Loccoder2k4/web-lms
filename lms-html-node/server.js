const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3005;
const DB_PATH = path.join(__dirname, "db.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function findCourse(db, courseId) {
  return db.courses.find((course) => course.id === Number(courseId));
}

app.get("/api/summary", (_req, res) => {
  const db = readDb();
  res.json({
    totalCourses: db.courses.length,
    totalLessons: db.courses.reduce((total, course) => total + course.lessons.length, 0),
    totalEnrollments: db.enrollments.length,
    totalSubmissions: db.submissions.length
  });
});

app.get("/api/courses", (_req, res) => {
  const db = readDb();
  res.json(db.courses);
});

app.get("/api/courses/:id", (req, res) => {
  const db = readDb();
  const course = findCourse(db, req.params.id);

  if (!course) {
    return res.status(404).json({ message: "Course not found." });
  }

  return res.json(course);
});

app.get("/api/announcements", (_req, res) => {
  const db = readDb();
  res.json(db.announcements);
});

app.get("/api/submissions", (_req, res) => {
  const db = readDb();
  res.json(db.submissions.slice().reverse());
});

app.post("/api/enroll", (req, res) => {
  const { studentName, courseId } = req.body;

  if (!studentName || !courseId) {
    return res.status(400).json({ message: "studentName and courseId are required." });
  }

  const db = readDb();
  const course = findCourse(db, courseId);

  if (!course) {
    return res.status(404).json({ message: "Course not found." });
  }

  const enrollment = {
    id: Date.now(),
    studentName: String(studentName).trim(),
    courseId: course.id,
    createdAt: new Date().toISOString()
  };

  db.enrollments.push(enrollment);
  writeDb(db);

  return res.status(201).json({
    message: `Enrollment created for ${enrollment.studentName}.`,
    enrollment
  });
});

app.post("/api/submissions", (req, res) => {
  const { studentName, courseId, note } = req.body;

  if (!studentName || !courseId || !note) {
    return res.status(400).json({ message: "studentName, courseId, and note are required." });
  }

  const db = readDb();
  const course = findCourse(db, courseId);

  if (!course) {
    return res.status(404).json({ message: "Course not found." });
  }

  const submission = {
    id: Date.now(),
    studentName: String(studentName).trim(),
    courseId: course.id,
    courseTitle: course.title,
    note: String(note).trim(),
    createdAt: new Date().toISOString()
  };

  db.submissions.push(submission);
  writeDb(db);

  return res.status(201).json({
    message: "Submission saved successfully.",
    submission
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Mini LMS server is running at http://localhost:${PORT}`);
});
