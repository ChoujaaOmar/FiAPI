import { env } from "../config/env.js";
import { Client } from "pg";
import { pool } from "./pool.js";
import {
  usersTable,
  accountsTable,
  transactionsTable,
  indexes,
  refrechTokenTable,
  triggersAndFunctions,
} from "./schemas.js";

function assertSafeIdentifier(name) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Unsafe SQL identifier: ${name}`);
  }
  return `"${name}"`;
}

export async function createDatabase() {
  const client = new Client({
    user: env.DB_USER,
    host: env.DB_HOST,
    database: env.DEFAULT_DB,
    password: env.DB_PASSWORD,
    port: env.DB_PORT,
  });

  await client.connect();

  try {
    const check = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [env.DB_NAME],
    );

    if (check.rowCount === 0) {
      const safeDbName = assertSafeIdentifier(env.DB_NAME);
      await client.query(`CREATE DATABASE ${safeDbName}`);
      console.log(`${env.DB_NAME} DataBase created`);
    }
  } catch (e) {
    console.error("Error creating the database:", e.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

export const connect = async () => {
  const pgClient = await pool.connect();
  try {
    await pgClient.query("BEGIN");
    await pgClient.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

    await pgClient.query(usersTable);
    await pgClient.query(accountsTable);
    await pgClient.query(transactionsTable);
    await pgClient.query(refrechTokenTable);

    for (const indexQuery of indexes) {
      await pgClient.query(indexQuery);
    }

    await pgClient.query(triggersAndFunctions);
    await pgClient.query("COMMIT");

    console.log(
      `PostgreSQL connected successfully to database: ${env.DB_NAME}`,
    );
  } catch (err) {
    try {
      await pgClient.query("ROLLBACK");
    } catch {
    }
    console.error("Database error:", err);
    process.exit(1);
  } finally {
    pgClient.release();
  }
};
