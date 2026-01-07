const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "postgres",   // nom du service docker
  user: process.env.PGUSER || "skincheck_user",
  password: process.env.PGPASSWORD || "skincheck_password",
  database: process.env.PGDATABASE || "skincheck",
  port: Number(process.env.PGPORT || 5432),
});

module.exports = pool;
