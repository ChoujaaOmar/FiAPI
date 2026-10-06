const mongoose = require("mongoose");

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
const idempotencyKey = mongoose.model("idempotencyKey", idempotencySchema);

module.exports = idempotencyKey;
