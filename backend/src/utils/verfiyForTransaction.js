import { query } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "./ApiError.js";
import parseNumber from "./parseNumber.js";
const verify = async (user, acc_id, amount, pin) => {
    if (!user || !user.user_id) {
        throw new ApiError(401, "Unauthorized user context");
    }
    amount = parseNumber(amount);
    if (!amount || amount <= 0) {
        throw new ApiError(
            400,
            "A valide amount that's greater than zero is required!",
        );
    }
    if (!pin || !/^\d{4}$/.test(String(pin))) {
        throw new ApiError(400, "A valide Pin of 4 digits is required!");
    }
    if (!acc_id) {
        throw new ApiError(400, "Account ID is required");
    }

    const results = await query(
        "SELECT pin_hash FROM accounts WHERE acc_id=$1",
        [acc_id],
    );
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid credentials!");
    }
    return;
};

export { verify };
