const { pool, query } = require("../config/dbConnections");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcrypt");
const { verifyPin } = require("../utils/verifications");

const deposit = async (user=null, acc_id = null, amount = 0, pin = "") => {
    await verifyPin(pin);
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const results = await pgClient.query(
            "UPDATE accounts SET balance= balance + $1 WHERE acc_id=$2 AND owner_id=$3 RETURNING balance",
            [amount, acc_id, user.user_id],
        );
        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [null, acc_id, "DEPOSIT", amount],
        );

        await pgClient.query("COMMIT");
        return { new_balance: results.rows[0].balance };
    } catch (e) {
        await pgClient.query("ROLLBACK");
        throw new ApiError(500, "Deposit transaction failed");
    } finally {
        pgClient.release();
    }
};

const withdraw = async (user, acc_id = null, amount = 0, pin = "") => {
    await verifyPin(pin);
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");

        const results = await pgClient.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND owner_id=$3 AND balance >= $1 RETURNING balance",
            [amount, acc_id, user.user_id],
        );
        if (results.rowCount === 0) {
            throw new ApiError(500, "Server Error!");
        }

        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [acc_id, null, "WITHDRAWAL", amount],
        );

        await pgClient.query("COMMIT");

        return { new_balance: results.rows[0].balance };
    } catch (e) {
        await pgClient.query("ROLLBACK");
        throw new ApiError(500, "Withdrawal transaction failed");
    } finally {
        pgClient.release();
    }
};


const transfer = async (
    user,
    from_account_id=null,
    to_account_number=null,
    amount=0,
    pin="",
) => {
    await verifyPin(pin);

    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");

        let results1 = await pgClient.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND owner_id=$3 AND balance >= $1 RETURNING balance",
            [amount, from_account_id, user.user_id],
        );
        if (results1.rowCount === 0) {
            throw new ApiError(500, "There's no enough money.");
        }
        const { balance: balance1 } = results1.rows[0];
        let results2 = await pgClient.query(
            "UPDATE accounts SET balance= balance + $1 WHERE account_number=$2 RETURNING balance, acc_id",
            [amount, to_account_number],
        );
        const reuslts3 = await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4) RETURNING tran_id",
            [from_account_id, results2.rows[0].acc_id, "TRANSFER", amount],
        );

        await pgClient.query("COMMIT");

        return {
            transfer_id: reuslts3.rows[0].tran_id,
            new_balance: balance1,
        };
    } catch (e) {
        await pgClient.query("ROLLBACK");
        throw new ApiError(500, "Transfer transaction failed");
    } finally {
        pgClient.release();
    }
};

module.exports = { deposit, withdraw, transfer };
