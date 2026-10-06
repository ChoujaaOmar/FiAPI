const idempotencyKey = require("../schemas/mongoSchema");

const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const send = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");

/* 

doc: {
    idem: ...
    status: ...
    response: {status, body}
    createdAt: ...

}

*/
const idempontencyHandler = async (
    req,
    status = "processing",
    response = null,
) => {
    const idem = req.headers["idempotency-key"];

    if (!idem) {
        console.log(
            `something is wrong in the idempontencyHanlder, the idem is null.`,
        );
        process.exit(1);
    }

    let newDoc = response ? { status, response } : { status };

    let session = req.mongoSession || null;
    if (!session) {
        console.log(`error in the idempontencyHandler; the session is null.`);
        process.exit(1);
    }

    const doc = await idempotencyKey.findOneAndUpdate(
        { idem },
        { $set: newDoc },
        { upsert: true, returnDocument: "after" },
    );
    await session.commitTransaction();
    return doc;
};

module.exports = idempontencyHandler;
