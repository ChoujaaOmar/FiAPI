import { query } from "../config/postgres.config.js";
import bcrypt from "bcrypt"
import ApiError from "../utils/ApiError.js";


const verifyPin = async (pin, acc_id) => {
    const results = await query(
        "SELECT pin_hash FROM accounts WHERE acc_id=$1",
        [acc_id],
    );
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid credentials!");
    }
    return true;
};

export  {verifyPin}
