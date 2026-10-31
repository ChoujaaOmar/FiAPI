const { Pool } = require("pg");
// const { createClient } = require("redis");

// const redisClient = createClient({
//     url: "redis://127.0.0.1:6379",
// });

// redisClient.on("connect", () =>
//     console.log("Successfully connected to Memurai (Redis)!"),
// );
// redisClient.on("error", (err) =>
//     console.error("Memurai Connection Error:", err),
// );


const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const connectDBs = async () => {
    try {

        const pgClient = await pool.connect();
        console.log(
            `PostgreSQL connected successfully to database: ${process.env.DB_NAME}`,
        );
        pgClient.release(); 

        // await redisClient.connect();

        
    } catch (err) {
        console.error(`Database connection error: ${err.message}`);
        process.exit(1);
    }
};

module.exports = {
    connectDBs,
    // redisClient,
    query: (text, params) => pool.query(text, params),
    pool,
};
