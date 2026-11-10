const { query } = require("../config/dbConnections");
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

const deleteUser = async (user, password) => {
    let result = await query(
        "SELECT password_hash FROM users WHERE user_id=$1 ",
        [user.user_id],
    );

    const isValide = await bycrpt.compare(
        password,
        result.rows[0].password_hash,
    );

    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
    result = await query("DELEETE FROM users WHERE user_id=$2", [user.user_id]);

    if (result.affictedRows === 0) {
        throw new ApiError(404, "User not Found");
    }
    return true;
};

module.exports = { getUser, deleteUser };
