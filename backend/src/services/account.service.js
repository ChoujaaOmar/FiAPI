const bcrypt = require("bcrypt");
const ApiError = require("../utils/ApiError");
const { query, pool } = require("../config/dbConnections");
const asyncHandler = require("../utils/asyncHandler");
const send = require("../utils/response");

const createAccount = async (user, pin, account_number, balance) => {
    const pin_hash = await bcrypt.hash(pin, 10);
    const client = await pool.connect();
    try {
        client.query("BEGIN");

        const results = await client.query(
            "INSERT INTO accounts (account_number, owner_id, pin_hash, balance) VALUES ($1, $2, $3, $4) RETURNING  acc_id",
            [account_number, user.user_id, pin_hash, balance],
        );
        const account = results.rows[0];
        if (balance !== 0) {
            await client.query(
                "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
                [null, account.acc_id, "DEPOSIT", balance],
            );
        }

        await client.query(
            "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1 RETURNING num_accounts",
            [user.user_id],
        );

        await client.query("COMMIT");
        const data = {
            acc_id: account.acc_id,
            account_number: account_number,
            balance: balance,
            status: "ACTIVE",
        };
        return data;
    } catch (e) {
        await client.query("ROLLBACK");
        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
};

const getAccount = async (user, acc_id) => {
    const results = await query(
        "SELECT account_number, balance, status FROM accounts WHERE acc_id=$1 AND owner_id=$2",
        [acc_id, user.user_id],
    );

    const account = results.rows[0];
    const data = {
        account_number: account.account_number,
        balance: account.balance,
        status: account.status,
        owner: user.full_name,
    };
    return data;
};



module.exports = { createAccount, getAccount };
