import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

const isProduction = env.NODE_ENV === "production";

export const pool = new Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT,

  max: env.DB_POOL_MAX,
  min: env.DB_POOL_MIN,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  maxLifetimeMillis: 1_800_000,
  ssl: isProduction
    ? { rejectUnauthorized: env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
    : false,
});


pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL idle client error:", err);
});


export const query = (text, params) => pool.query(text, params);

export const closePool = async () => {
  await pool.end();
};
