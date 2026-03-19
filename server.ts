import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Database
const dbPath = path.join(__dirname, 'database.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    usn TEXT UNIQUE NOT NULL,
    department TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    marks INTEGER NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    UNIQUE(student_id, subject_id)
  );
`);

// Insert default admin and subjects
const insertAdmin = db.prepare('INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)');
insertAdmin.run('admin', 'admin123'); // In a real app, hash this password!

const insertSubject = db.prepare('INSERT OR IGNORE INTO subjects (subject_name) VALUES (?)');
const defaultSubjects = ['Mathematics', 'Physics', 'Computer Science', 'English', 'Chemistry'];
defaultSubjects.forEach(sub => insertSubject.run(sub));


async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Login
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const stmt = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?');
    const user = stmt.get(username, password);
    
    if (user) {
      res.json({ success: true, message: 'Login successful' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard', (req, res) => {
    const studentsCount = db.prepare('SELECT COUNT(*) as count FROM students').get() as { count: number };
    const subjectsCount = db.prepare('SELECT COUNT(*) as count FROM subjects').get() as { count: number };
    const marksCount = db.prepare('SELECT COUNT(*) as count FROM marks').get() as { count: number };
    
    res.json({
      students: studentsCount.count,
      subjects: subjectsCount.count,
      marks: marksCount.count
    });
  });

  // Add Student
  app.post('/api/students', (req, res) => {
    const { name, usn, department } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO students (name, usn, department) VALUES (?, ?, ?)');
      const result = stmt.run(name, usn, department);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ success: false, message: 'USN already exists' });
      } else {
        res.status(500).json({ success: false, message: error.message });
      }
    }
  });

  // Get all students
  app.get('/api/students', (req, res) => {
    const students = db.prepare('SELECT * FROM students ORDER BY name').all();
    res.json(students);
  });

  // Get all subjects
  app.get('/api/subjects', (req, res) => {
    const subjects = db.prepare('SELECT * FROM subjects ORDER BY subject_name').all();
    res.json(subjects);
  });

  // Add Marks
  app.post('/api/marks', (req, res) => {
    const { student_id, subject_id, marks } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO marks (student_id, subject_id, marks) VALUES (?, ?, ?) ON CONFLICT(student_id, subject_id) DO UPDATE SET marks=excluded.marks');
      stmt.run(student_id, subject_id, marks);
      res.json({ success: true, message: 'Marks added successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Get Result by USN
  app.get('/api/results/:usn', (req, res) => {
    const usn = req.params.usn;
    const student = db.prepare('SELECT * FROM students WHERE usn = ?').get(usn) as any;
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const marks = db.prepare(`
      SELECT s.subject_name, m.marks 
      FROM marks m 
      JOIN subjects s ON m.subject_id = s.id 
      WHERE m.student_id = ?
    `).all(student.id) as any[];

    let total = 0;
    marks.forEach(m => total += m.marks);
    const maxTotal = marks.length * 100;
    const percentage = marks.length > 0 ? (total / maxTotal) * 100 : 0;
    
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    else if (percentage >= 40) grade = 'E';

    res.json({
      success: true,
      student,
      marks,
      summary: {
        total,
        maxTotal,
        percentage: percentage.toFixed(2),
        grade
      }
    });
  });

  // --- Vite Middleware / Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
