import { query } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";

const verify = async (
    user = undefined,
    acc_id = undefined,
    amount = 0,
    pin = 0,
) => {
    if (!user || !user.user_id) {
        throw new ApiError(401, "Unauthorized user context");
    }
    if (typeof amount !== "number" || amount <= 0) {
        throw new ApiError(400, "Withdrawal amount must be greater than zero");
    }
    if (!pin || pin >= 10000 || pin <= 1000) {
        throw new ApiError(400, "A valide Pin is required!");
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
