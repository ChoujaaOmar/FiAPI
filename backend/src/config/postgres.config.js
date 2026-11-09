const { Pool } = require("pg");


const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const connect = async () => {
    try {
        const pgClient = await pool.connect();
        console.log(
            `PostgreSQL connected successfully to database: ${process.env.DB_NAME}`,
        );
        pgClient.release();

    
    } catch (err) {
        console.log(`Database  error: ${err}`);
        process.exit(1);
    }
};

module.exports = {
    connect,
    query: (text, params) => pool.query(text, params),
    pool,
};
