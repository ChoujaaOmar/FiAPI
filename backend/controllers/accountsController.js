const bcrypt = require("bcrypt");
const { query } = require("../config/dbConnections");
const asyncHandler = require("../utils/asyncHandler");
const send = require("../utils/response");

const createAccount = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { pin, account_number, balance = 0 } = req.body;
    const pin_hash = await bcrypt.hash(pin, 10);

    const results = await query(
        "INSERT INTO accounts (account_number, owner_id, pin_hash, balance) VALUES ($1, $2, $3, $4) RETURNING  acc_id",
        [account_number, user.user_id, pin_hash, balance],
    );

    const account = results.rows[0];

    const resultsUser = await query(
        "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1 RETURNING num_accounts",
        [user.user_id],
    );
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
    const {user_id : owner_id} = req.user;


    await query("UPDATE accounts SET status=$1 WHERE acc_id=$2 AND owner_id=$3", [
        status,
        acc_id,
        owner_id
    ]);

    return send(res, { status: 200, data: { acc_id, status } });
});

module.exports = { createAccount, getAccount, setStatus };
