const express = require("express");
const cors = require("cors");
require("dotenv").config();
const axios = require("axios");

// PostgreSQL
const { Pool } = require("pg");

// Supabase (cloud optionnel)
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const AI_URL = process.env.AI_SERVICE_URL || "http://ai-service:8000";

/* =========================
   PostgreSQL (container)
   ========================= */
const pool = new Pool({
  host: "postgres", // nom du service Docker
  user: "skincheck_user",
  password: "skincheck_password",
  database: "skincheck",
  port: 5432,
});

// Création table (une fois au démarrage)
pool.query(`
  CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    image_url TEXT,
    label TEXT,
    confidence FLOAT,
    advice TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => {
  console.log("PostgreSQL table ready");
}).catch(console.error);

/* =========================
   Supabase (bonus cloud)
   ========================= */
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/* =========================
   Healthcheck
   ========================= */
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    backend: "Node.js",
    db: "PostgreSQL (Docker)",
    ai: "FastAPI",
    cloud: "Supabase (optional)"
  });
});

/* =========================
   Analyse IA
   ========================= */
app.post("/api/analyze", async (req, res) => {
  try {
    const { image_url } = req.body;

    // 1️⃣ Appel du service IA
    const aiResponse = await axios.post(
      "http://ai-service:8000/analyze",
      { image_url }
    );

    const { label, confidence, advice } = aiResponse.data;

    // 2️⃣ Sauvegarde dans PostgreSQL
    await pool.query(
      `
      INSERT INTO posts (image_url, label, confidence, advice)
      VALUES ($1, $2, $3, $4)
      `,
      [image_url, label, confidence, advice]
    );

    // 3️⃣ Retour au client
    res.json({
      label,
      confidence,
      advice,
      saved: true
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI or DB error" });
  }
});


/* =========================
   Create post (PostgreSQL)
   ========================= */
app.post("/api/posts", async (req, res) => {
  const { image_url, label, confidence, advice } = req.body;

  await pool.query(
    "INSERT INTO posts (image_url, label, confidence, advice) VALUES ($1,$2,$3,$4)",
    [image_url, label, confidence, advice]
  );

  res.status(201).json({ success: true });
});

/* =========================
   Get posts (PostgreSQL)
   ========================= */
app.get("/api/posts", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM posts ORDER BY created_at DESC"
  );
  res.json(rows);
});

/* =========================
   Supabase test (bonus)
   ========================= */
app.get("/api/cloud-test", async (req, res) => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .limit(5);

  if (error) return res.status(500).json({ error });
  res.json(data);
});

/* =========================
   Start server
   ========================= */
app.listen(PORT, () => {
  console.log(`Backend Node running on port ${PORT}`);
});
