const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const idempotencySchema = require("../schema/mongoSchema");
const send = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");

const idempotencyKey = mongoose.model("idempotencyKey", idempotencySchema);

const idempotencyMiddleware = asyncHandler(async (req, res, next) => {
    const idem = req.headers["idempotency-key"];

    if (!idem) throw new ApiError(400, "idempotency-key is required!");

    const session = await mongoose.startSession();

    session.startTransaction();
    try {
        const result = await idempotencyKey.findOneAndUpdate(
            { idem },
            { $setOnInsert: { idem, status: "processing" } },
            { upsert: true, new: true, includeResultMetadata: true, session },
        );

        const { status, response } = result.value;
        const isNew = !!result.lastErrorObject.upserted;

        if (!isNew) {
            await session.abortTransaction();
            session.endSession();
            if (status !== "processing") {
                send(res, {
                    status: 409,
                    message: "Request is still running, wait!",
                });
            } else {
                send(res, {
                    status: response.status,
                    message: `The request got ${status}`,
                    data: response.body,
                });
            }
        }

        req.mongoSession = session;
        next();
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error(
            `error in the idempontcy middleware line 51: ${err.message}`,
        );
        throw new ApiError(500, "Internel problems!");
    }
});

module.exports = idempotencyMiddleware;
