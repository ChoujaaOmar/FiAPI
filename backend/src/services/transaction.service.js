import { verifyPin } from "../utils/verfiyPin.js";

import { pool } from "../config/postgres.config.js";
import ApiError from "../utils/ApiError.js";

const deposit = async (user, accId, amount, pin) => {
    await verifyPin(accId , pin);
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const {rows: [{balance: newBalance}]} = await pgClient.query(
            "UPDATE accounts SET balance= balance + $1 WHERE acc_id=$2 AND user_id=$3 RETURNING balance",
            [amount, accId, user.userId],
        );
        if (!newBalance) {
            throw new ApiError(404, "Account not found or access denied");
        }
        await pgClient.query(
            "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
            [null, accId, "DEPOSIT", amount],
        );

        await pgClient.query("COMMIT");
        return { newBalance };
    } catch (err) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }
        if (err instanceof ApiError) {
            throw err;
        }
        throw new ApiError(500, "Deposit transaction failed");
    } finally {
        pgClient.release();
    }
};

const withdraw = async (user, accId, amount, pin) => {
    await verify(user, accId, amount, pin);
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const {rows: [{balance}]} = await pgClient.query(
            "SELECT balance FROM accounts WHERE acc_id = $1 AND user_id = $2 FOR UPDATE",
            [accId, user.userId],
        );

        if (!balance) {
            throw new ApiError(404, "Account not found or access denied");
        }

        const currentBalance = parseFloat(balance);
        if (currentBalance < amount) {
            throw new ApiError(400, "Insufficient funds");
        }

        const {rows: [{balance: newBalance}]} = await pgClient.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND user_id=$3 AND balance >= $1 RETURNING balance",
            [amount, accId, user.userId],
        );

        await pgClient.query(
            "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
            [accId, null, "WITHDRAWAL", amount],
        );

        await pgClient.query("COMMIT");

        return { newBalance };
    } catch (err) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }

        if (err instanceof ApiError) {
            throw err;
        }

        throw new ApiError(
            500,
            "An internal error occurred during the withdrawal.",
        );
    } finally {
        pgClient.release();
    }
};

const transfer = async (
    user,
    senderAccountId,
    receiverRib,
    amount,
    pin,
) => {

    verifyPin(senderAccountId, pin)
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        
        const {
            rows: [{ acc_id: receiverAccountId }],
        } = await pgClient.query("SELECT acc_id FROM accounts WHERE rib = $1", [
            receiverRib,
        ]);
        if (!receiverAccountId) {
            throw new ApiError(404, "Destination account not found");
        }


        if (senderAccountId === receiverAccountId) {
            throw new ApiError(
                400,
                "Cannot transfer funds to the same account",
            );
        }
        const firstId =
            senderAccountId < receiverAccountId ? senderAccountId : receiverAccountId;
        const secondId =
            senderAccountId < receiverAccountId ? receiverAccountId : senderAccountId;

        const lockQuery = await pgClient.query(
            "SELECT acc_id, balance FROM accounts WHERE acc_id = $1 OR acc_id = $2 ORDER BY acc_id FOR UPDATE",
            [firstId, secondId],
        );

        const accountsMap = new Map();
        lockQuery.rows.forEach((row) =>
            accountsMap.set(row.acc_id, parseFloat(row.balance)),
        );
        const sourceBalance = accountsMap.get(senderAccountId);
        if (sourceBalance === undefined) {
            throw new ApiError(
                404,
                "Source account not found or access denied",
            );
        }

        const ownershipCheck = await pgClient.query(
            "SELECT 1 FROM accounts WHERE acc_id = $1 AND user_id = $2",
            [senderAccountId, user.userId],
        );
        if (ownershipCheck.rows.length === 0) {
            throw new ApiError(403, "Access denied to source account");
        }

        if (sourceBalance < amount) {
            throw new ApiError(400, "Insufficient funds");
        }

        if (!accountsMap.has(receiverAccountId)) {
            throw new ApiError(404, "Destination account not found");
        }

        const {rows: [{balance: newBalance}]} = await pgClient.query(
            "UPDATE accounts SET balance = balance - $1 WHERE acc_id = $2 RETURNING balance",
            [amount, senderAccountId],
        );
        await pgClient.query(
            "UPDATE accounts SET balance = balance + $1 WHERE acc_id = $2",
            [amount, receiverAccountId],
        );
        const {
            rows: [{ tran_id: transactionId }],
        } = await pgClient.query(
            "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4) RETURNING tran_id",
            [senderAccountId, receiverAccountId, "TRANSFER", amount],
        );

        await pgClient.query("COMMIT");

        return {
            transactionId,
            newBalance,
        };
    } catch (err) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }
        if (err instanceof ApiError) {
            throw err;
        }
        throw new ApiError(500, "Transfer transaction failed");
    } finally {
        pgClient.release();
    }
};

export default { deposit, withdraw, transfer };
