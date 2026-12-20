import env from "./env.config.js";
import { Pool } from "pg";
import {
  usersTable,
  accountsTable,
  transactionsTable,
  indexes,
  refrechTokenTable,
} from "./tables.config.js";

const pool = new Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT,
});

const connect = async () => {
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

const query = (text, params) => pool.query(text, params);

export { connect, query, pool };
