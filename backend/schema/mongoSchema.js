const mongoose = require("mongoose");
const { connectMongoDB } = require("../config/dbConnection");

await connectMongoDB();
const idempotencySchema = new mongoose.Schema({
    idem: { type: String, required: true, unique: true, index: true },
    status: {
        type: String,
        enum: ["processing", "completed", "refused"],
        default: "processing",
    },
    response: {
        status: Number,
        body: Object,
    },
    createdAt: { type: Date, default: Date.now, expires: 86400 },
});

module.exports = idempotencySchema;
