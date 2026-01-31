const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(".")); // Serve static files like HTML, CSS, JS

// Path to students.json
const studentsFilePath = path.join(__dirname, "students.json");

// Helper function to read students
function readStudents() {
  const data = fs.readFileSync(studentsFilePath, "utf8");
  return JSON.parse(data);
}

// Helper function to write students
function writeStudents(students) {
  fs.writeFileSync(studentsFilePath, JSON.stringify(students, null, 2));
}

// GET /students - Get all students
app.get("/students", (req, res) => {
  try {
    const data = readStudents();
    res.json(data.students);
  } catch (error) {
    res.status(500).json({ error: "Failed to read students" });
  }
});

// POST /students - Add a new student
app.post("/students", (req, res) => {
  try {
    const data = readStudents();
    const newStudent = req.body;
    // Generate new ID
    const newId =
      data.students.length > 0
        ? Math.max(...data.students.map((s) => s.id)) + 1
        : 1;
    newStudent.id = newId;
    // Ensure skills is an array
    if (typeof newStudent.skills === "string") {
      newStudent.skills = newStudent.skills.split(",").map((s) => s.trim());
    }
    data.students.push(newStudent);
    writeStudents(data);
    res.status(201).json(newStudent);
  } catch (error) {
    res.status(500).json({ error: "Failed to add student" });
  }
});

// PUT /students/:id - Partially update a student
app.put("/students/:id", (req, res) => {
  try {
    const data = readStudents();
    const id = parseInt(req.params.id);
    const studentIndex = data.students.findIndex((s) => s.id === id);
    if (studentIndex === -1) {
      return res.status(404).json({ error: "Student not found" });
    }
    const updates = req.body;
    // Update only provided fields
    Object.keys(updates).forEach((key) => {
      if (key === "skills" && typeof updates.skills === "string") {
        data.students[studentIndex][key] = updates.skills
          .split(",")
          .map((s) => s.trim());
      } else {
        data.students[studentIndex][key] = updates[key];
      }
    });
    writeStudents(data);
    res.json(data.students[studentIndex]);
  } catch (error) {
    res.status(500).json({ error: "Failed to update student" });
  }
});

// DELETE /students/:id - Delete a student
app.delete("/students/:id", (req, res) => {
  try {
    const data = readStudents();
    const id = parseInt(req.params.id);
    const studentIndex = data.students.findIndex((s) => s.id === id);
    if (studentIndex === -1) {
      return res.status(404).json({ error: "Student not found" });
    }
    const deletedStudent = data.students.splice(studentIndex, 1)[0];
    writeStudents(data);
    res.json(deletedStudent);
  } catch (error) {
    res.status(500).json({ error: "Failed to delete student" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
