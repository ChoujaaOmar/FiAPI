const bcrypt = require("bcrypt");
const ApiError = require("../utils/ApiError")
const { query, pool } = require("../config/dbConnections");
const asyncHandler = require("../utils/asyncHandler");
const send = require("../utils/response");

const createAccount = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { pin, account_number, balance = 0 } = req.body;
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
        return send(res, {
            status: 201,
            message: `Successfully created the account ${account.account_number}`,
            data: {
                acc_id: account.acc_id,
                account_number: account_number,
                balance: balance,
                status: "ACTIVE",
            },
        });
    } catch (e) {
        await client.query("ROLLBACK");

        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
});

const getAccount = asyncHandler(async (req, res, next) => {
    const { acc_id } = req.params;
    const user = req.user;

    const results = await query(
        "SELECT account_number, balance, status FROM accounts WHERE acc_id=$1 AND owner_id=$2",
        [acc_id, user.user_id],
    );

    const account = results.rows[0];

    return send(res, {
        status: 200,
        data: {
            account_number: account.account_number,
            balance: account.balance,
            status: account.status,
            owner: user.full_name,
        },
    });
});

const setStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.query;
    const { acc_id } = req.params;
    const { user_id: owner_id } = req.user;

    await query(
        "UPDATE accounts SET status=$1 WHERE acc_id=$2 AND owner_id=$3",
        [status, acc_id, owner_id],
    );

    return send(res, { status: 200, data: { acc_id, status } });
});

module.exports = { createAccount, getAccount, setStatus };
