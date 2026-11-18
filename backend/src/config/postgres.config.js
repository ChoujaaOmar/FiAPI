import { Pool } from "pg";
import dotenv from "dotenv"
import env from "./env.config.js";

dotenv.config()
const pool = new Pool({
    user: env.DB_USER,
    host: env.DB_HOST,
    database: env.DB_NAME,
    password: env.DB_PASSWORD,
    port: env.DB_PORT,
});

const connect = async () => {
    try {
        const pgClient = await pool.connect();
        console.log(
            `PostgreSQL connected successfully to database: ${env.DB_NAME}`,
        );
        pgClient.release();
    } catch (err) {
        console.log(`Database  error: ${err}`);
        process.exit(1);
    }
};
const query =  (text, params) => pool.query(text, params)

export  {
    connect,
    query,
    pool,
}
