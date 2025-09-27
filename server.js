// server.js
import express from "express";
import cors from "cors";
import pkg from "pg"; // ใช้ PostgreSQL
const { Pool } = pkg;

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.PGUSER || "postgres",
  host: process.env.PGHOST || "localhost", // ใช้ localhost แทน db
  database: process.env.PGDATABASE || "todo_db",
  password: process.env.PGPASSWORD || "12345678",
  port: process.env.PGPORT || 5432,
});



// สร้าง table ถ้าไม่มี
(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT FALSE
    )
  `);
})();

// API ทดสอบ root
app.get("/", (req, res) => {
  res.send("Todo API Server is running");
});

// =====================
// CRUD สำหรับ Todos
// =====================

// CREATE - เพิ่ม Todo ใหม่
app.post("/todos", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  try {
    const result = await pool.query(
      "INSERT INTO todos (title) VALUES ($1) RETURNING *",
      [title]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// READ - ดึง Todo ทั้งหมด
app.get("/todos", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM todos ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// UPDATE - toggle completed หรือแก้ไข Todo
app.put("/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  try {
    const current = await pool.query("SELECT * FROM todos WHERE id = $1", [id]);
    if (current.rows.length === 0) return res.status(404).json({ error: "Todo not found" });

    const newCompleted = completed !== undefined ? completed : current.rows[0].completed;
    const newTitle = title || current.rows[0].title;

    const result = await pool.query(
      "UPDATE todos SET completed = $1, title = $2 WHERE id = $3 RETURNING *",
      [newCompleted, newTitle, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// DELETE - ลบ Todo
app.delete("/todos/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("DELETE FROM todos WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Todo not found" });

    res.json({ message: "Todo deleted", todo: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// เริ่ม server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
