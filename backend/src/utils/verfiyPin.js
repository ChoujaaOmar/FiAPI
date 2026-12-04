import { query } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "./ApiError.js";
import asyncHandler from "../middlewares/asyncHandler.middleware.js";


export const verifyPin = asyncHandler(async (accId, pin) => {
    if(!pin){
        throw new ApiError(400, "Pin is required!");
    }

    const results = await query(
        "SELECT pin_hash FROM accounts WHERE acc_id=$1",
        [accId],
    )

    if(results.rows.length === 0){
        throw new ApiError(404, "The account not found!")
    }
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid Pin!");
    }
    return;
});

