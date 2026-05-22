const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config({ override: true });

const app = express();

app.use(cors());
app.use(express.json());

console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_NAME:", process.env.DB_NAME);

const db = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false,
  },
});

app.get("/", (req, res) => {
  res.send("DAV Admission Backend is running");
});

app.get("/students", async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM students ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error("GET /students error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const {
      admissionNo,
      candidate,
      father,
      mother,
      dob,
      address,
      admissionDate,
      tcDate,
    } = req.body;

    const sql = `
      INSERT INTO students 
      ("admissionNo", candidate, father, mother, dob, address, "admissionDate", "tcDate")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await db.query(sql, [
      admissionNo,
      candidate,
      father,
      mother,
      dob || null,
      address || null,
      admissionDate || null,
      tcDate || null,
    ]);

    res.json({
      message: "Student record saved successfully",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("POST /students error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.delete("/students/:admissionNo", async (req, res) => {
  try {
    const admissionNo = req.params.admissionNo;

    await db.query('DELETE FROM students WHERE "admissionNo" = $1', [
      admissionNo,
    ]);

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("DELETE /students error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});