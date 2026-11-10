const { query } = require("../config/dbConnections");
const send = require("../utils/Send");
const asyncHandler = require("../middlewares/asyncHandler.middleware");
const ApiError = require("../utils/ApiError");
const bycrpt = require("bcrypt");

const getUser = async (user) => {
    const userData = await query(
        "SELECT full_name, cin ,num_accounts, is_active FROM users WHERE email=$1 AND user_id=$2 AND is_active=$3",
        [user.email, user.user_id, true],
    );
    const accountData = await query(
        "SELECT account_number, acc_id FROM accounts WHERE owner_id=$1",
        [user.user_id],
    );
    if (userData.rows[0]) {
        return {
            user_id: user.user_id,
            email: user.email,
            ...userData.rows[0],
            accounts: accountData.rows,
        };
    }
    throw new ApiError(404, "User Not Found!", "NOT_FOUND");
};

module.exports = { getUser };
