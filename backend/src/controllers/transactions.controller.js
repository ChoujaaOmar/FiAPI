const { pool, query } = require("../config/dbConnections");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const send = require("../utils/response");
const bcrypt = require("bcrypt");
const deposit = asyncHandler(async (req, res, next) => {
    const { acc_id, amount, pin = "" } = req.body;
    const user = req.user;

    const results = await query(
        "SELECT pin_hash, status FROM accounts WHERE acc_id=$1",
        [acc_id],
    );
    if (results.rows[0].status !== "ACTIVE") {
        throw new ApiError(401, "Active the account first!");
    }
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid credentials!");
    }
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const reuslts = await pgClient.query(
            "UPDATE accounts SET balance= balance + $1 WHERE acc_id=$2 AND owner_id=$3 RETURNING balance",
            [amount, acc_id, user.user_id],
        );
        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [null, acc_id, "DEPOSIT", amount],
        );

        await pgClient.query("COMMIT");

        return send(res, {
            status: 200,
            message: "deposit transaction successful",
            data: { balance: reuslts.rows[0].balance },
        });
    } catch (e) {
        await pgClient.query("ROLLBACK");
        throw new ApiError(500, "Deposit transaction failed");
    } finally {
        pgClient.release();
    }
});

const withdrawal = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { acc_id, amount, pin = "" } = req.body;
    
    const results = await query(
        "SELECT pin_hash, status FROM accounts WHERE acc_id=$1",
        [acc_id],
    );


    if (results.rows[0].status !== "ACTIVE") {
        throw new ApiError(401, "Active the account first!");
    }
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid credentials!");
    }

    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");

        const results = await pgClient.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND owner_id=$3 AND balance >= $1 RETURNING balance",
            [amount, acc_id, user.user_id],
        );
        if( results.rowCount === 0){
            throw new ApiError(500, "Server Error!")
        }

        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [acc_id, null, "WITHDRAWAL", amount],
        );

        await pgClient.query("COMMIT");

        return send(res, {
            status: 200,
            message: "Withdrawal transaction successful",
            data: { balance: results.rows[0].balance },
        });
    } catch (e) {
        await pgClient.query("ROLLBACK");
        throw new ApiError(500, "Withdrawal transaction failed");
    } finally {
        pgClient.release();
    }
});

const transfer = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { from_account_id, to_account_number, amount, pin } = req.body;

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        let results1 = await client.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND owner_id=$3 AND balance >= $1 RETURNING balance",
            [amount, from_account_id, user.user_id],
        );
        if(results1.rowCount === 0){
            throw new ApiError(500, "There's no enough money.")
        }
        const { balance: balance1 } = results1.rows[0];
        let results2 = await client.query(
            "UPDATE accounts SET balance= balance + $1 WHERE account_number=$2 RETURNING balance, acc_id",
            [amount, to_account_number],
        );
        const reuslts3 = await client.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4) RETURNING tran_id",
            [from_account_id, results2.rows[0].acc_id, "TRANSFER", amount],
        );

        await client.query("COMMIT");

        return send(res, {
            status: 200,
            message: "transfer transaction successful",
            data: {
                transfer_id: reuslts3.rows[0].tran_id,
                new_balance: balance1,
            },
        });
    } catch (e) {
       
        await client.query("ROLLBACK");
        throw new ApiError(500, "Transfer transaction failed");
    } finally {
        client.release();
    }
});

module.exports = { deposit, withdrawal, transfer };
