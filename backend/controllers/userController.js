const { query } = require("../config/dbConnections");
const send = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const getUser = asyncHandler(async (req, res, next) => {
    let user = req.user;

    const results = await query(
        "SELECT full_name, cin ,num_accounts FROM users WHERE email=$1 AND user_id=$2 AND is_active=$3",
        [user.email, user.user_id, true],
    );
    const accounts = await query(
        "SELECT account_number, acc_id FROM accounts WHERE owner_id=$1",
        [user.user_id],
    );
    user = { user_id: user.user_id, email: user.email, ...results.rows[0], accounts: accounts.rows };

    if (user) {
        return send(res, {
            status: 200,
            data: user,
            message: "here is your information!",
        });
    }
    throw new ApiError(404, "User Not Found!", "NOT_FOUND")
});

const deleteUser = asyncHandler(async (req, res, next) => {
        let user = req.user;

        const resutls = query(
            "UPDATE users SET is_active=$1 WHERE user_id=$2 RETURNING ",
            [false, user.user_id],
        );
});
module.exports = { getUser };
