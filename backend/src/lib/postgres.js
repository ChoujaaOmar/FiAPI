import {env} from "../config/env.config.js";
import { Pool, Client } from "pg";

import {
  usersTable,
  accountsTable,
  transactionsTable,
  indexes,
  refrechTokenTable,
} from "../config/tables.config.js";

export const pool = new Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT,
});

export async function createDatabase() {
  const client = new Client({
    user: env.DB_USER,
    host: env.DB_HOST,
    database: env.DEFAULT_DB,
    password: env.DB_PASSWORD,
    port: env.DB_PORT,
  });

  await client.connect();

  const check = await client.query(
    "SELECT 1 FROM pg_database WHERE datname=$1",
    [env.DB_NAME],
  );
  if (check.rowCount === 0) {
    try {
      await client.query(`CREATE DATABASE ${env.DB_NAME}`);
      console.log(`${env.DB_NAME} DataBase created`);
    } catch (e) {
      console.log("error creating the database: ", e.message);
      process.exit(0);
    }
  }

  await client.end();
}

export const connect = async () => {
  const pgClient = await pool.connect();
  try {
    await pgClient.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

    await pgClient.query(usersTable);
    await pgClient.query(accountsTable);
    await pgClient.query(transactionsTable);
    await pgClient.query(refrechTokenTable);

    for (const indexQuery of indexes) {
      await pgClient.query(indexQuery);
    }

    console.log(
      `PostgreSQL connected successfully to database: ${env.DB_NAME}`,
    );
  } catch (err) {
    console.log(`Database error: ${err}`);
    process.exit(1);
  } finally {
    pgClient.release();
  }
};

export const query = (text, params) => pool.query(text, params);
