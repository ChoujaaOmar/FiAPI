// config/dbConnection.js
const { Pool } = require("pg");
const mongoose = require("mongoose");

// 1. PostgreSQL Pool Setup
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// 2. Combined Connection Function
const connectDBs = async () => {
    try {
        // Connect to MongoDB (for Idempotency Keys)
        const mongoConn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(
            `MongoDB connected successfully: ${mongoConn.connection.host}\n retry: ${mongoConn.connection.client.options.retryWrites}`,
        );

        // Test PostgreSQL Connection (for Core Banking Data)
        const pgClient = await pool.connect();
        console.log(
            `PostgreSQL connected successfully to database: ${process.env.DB_NAME}`,
        );
        pgClient.release(); // Release client back to the pool
    } catch (err) {
        console.error(`Database connection error: ${err.message}`);
        process.exit(1);
    }
};

module.exports = {
    connectDBs,
    // PostgreSQL query helpers
    query: (text, params) => pool.query(text, params),
    pool,
};
