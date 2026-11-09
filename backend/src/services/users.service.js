const { query } = require("../config/dbConnections");
const send = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const bycrpt = require("bcrypt");

const getUser = asyncHandler(async (req, res, next) => {
    let user = req.user;
    const results = await query(
        "SELECT full_name, cin ,num_accounts, is_active FROM users WHERE email=$1 AND user_id=$2 AND is_active=$3",
        [user.email, user.user_id, true],
    );
    const accounts = await query(
        "SELECT account_number, acc_id FROM accounts WHERE owner_id=$1",
        [user.user_id],
    );
    user = {
        user_id: user.user_id,
        email: user.email,
        ...results.rows[0],
        accounts: accounts.rows,
    };

    if (user) {
        return send(res, {
            status: 200,
            data: user,
            message: "here is your information!",
        });
    }
    throw new ApiError(404, "User Not Found!", "NOT_FOUND");
});

const deleteUser = asyncHandler(async (req, res, next) => {
    let user = req.user;
    const { password } = req.body;
    let results = await query(
        "SELECT password_hash FROM users WHERE user_id=$1 ",
        [user.user_id],
    );
    const isValide = await bycrpt.compare(
        password,
        results.rows[0].password_hash,
    );

    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
    results = await query(
        "UPDATE users SET is_active=$1 WHERE user_id=$2 RETURNING * ",
        [false, user.user_id],
    );

    if (results.rows[0]) {
        return send(res, {
            status: 200,
            message: "User account deactivated",
        });
    }
});

const activateUser = asyncHandler(async (req, res, next) => {
    const { password } = req.body;
    const user = req.user;
    let results = await query(
        "SELECT password_hash FROM users WHERE user_id=$1 ",
        [user.user_id],
    );
    const isValide = await bycrpt.compare(
        password,
        results.rows[0].password_hash,
    );

    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
    results = await query(
        "UPDATE users SET is_active=$1 WHERE user_id=$2 RETURNING * ",
        [true, user.user_id],
    );

    if (results.rows[0]) {
        return send(res, {
            status: 200,
            message: "User account activated",
        });
    }
});
module.exports = { getUser, deleteUser, activateUser };
