import env from "./env.config.js";
import { Client } from "pg";
async function createDatabase() {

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

export default createDatabase;
