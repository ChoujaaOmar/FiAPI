const mongoose = require("mongoose");
const connectMongoDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(` mongodb connection error: ${err.message}`);
        process.exit(1);
    }
};

module.exports = { connectMongoDB };
