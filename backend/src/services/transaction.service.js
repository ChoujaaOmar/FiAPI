import { verifyPin } from "../utils/verifications.js";

import { pool } from "../config/postgres.config.js";
import ApiError from "../utils/ApiError.js";

const deposit = async (
    user = undefined,
    acc_id = undefined,
    amount = 0,
    pin = "",
) => {
    if (!user || !user.user_id) {
        throw new ApiError(401, "Unauthorized user context");
    }
    if (!acc_id) {
        throw new ApiError(400, "Account ID is required");
    }
    if (typeof amount !== "number" || amount <= 0) {
        throw new ApiError(400, "Deposit amount must be greater than zero");
    }

    await verifyPin(pin, acc_id);

    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const results = await pgClient.query(
            "UPDATE accounts SET balance= balance + $1 WHERE acc_id=$2 AND owner_id=$3 RETURNING balance",
            [amount, acc_id, user.user_id],
        );
        if (results.rows.length === 0) {
            throw new ApiError(404, "Account not found or access denied");
        }
        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [null, acc_id, "DEPOSIT", amount],
        );

        await pgClient.query("COMMIT");
        return { new_balance: results.rows[0].balance };
    } catch (e) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }
        if (e instanceof ApiError) {
            throw e;
        }
        throw new ApiError(500, "Deposit transaction failed");
    } finally {
        pgClient.release();
    }
};

const withdraw = async (user, acc_id = null, amount = 0, pin = "") => {
    if (!user || !user.user_id) {
        throw new ApiError(401, "Unauthorized user context");
    }
    if (!acc_id) {
        throw new ApiError(400, "Account ID is required");
    }
    if (typeof amount !== "number" || amount <= 0) {
        throw new ApiError(400, "Withdrawal amount must be greater than zero");
    }

    await verifyPin(pin, acc_id);
    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const accountCheck = await pgClient.query(
            "SELECT balance FROM accounts WHERE acc_id = $1 AND owner_id = $2 FOR UPDATE",
            [acc_id, user.user_id],
        );

        if (accountCheck.rows.length === 0) {
            throw new ApiError(404, "Account not found or access denied");
        }

        const currentBalance = parseFloat(accountCheck.rows[0].balance);
        if (currentBalance < amount) {
            throw new ApiError(400, "Insufficient funds");
        }

        const results = await pgClient.query(
            "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND owner_id=$3 AND balance >= $1 RETURNING balance",
            [amount, acc_id, user.user_id],
        );

        await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
            [acc_id, null, "WITHDRAWAL", amount],
        );

        await pgClient.query("COMMIT");

        return { new_balance: results.rows[0].balance };
    } catch (e) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }

        if (e instanceof ApiError) {
            throw e;
        }

        console.error("Unexpected withdrawal error:", e);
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
    from_account_id = null,
    to_account_number = null,
    amount = 0,
    pin = "",
) => {
    if (!user || !user.user_id) {
        throw new ApiError(401, "Unauthorized user context");
    }
    if (!from_account_id || !to_account_number) {
        throw new ApiError(
            400,
            "Source account and target account number are required",
        );
    }
    if (typeof amount !== "number" || amount <= 0) {
        throw new ApiError(400, "Transfer amount must be greater than zero");
    }

    await verifyPin((pin = ""), (from_account_id = undefined));

    const pgClient = await pool.connect();

    try {
        await pgClient.query("BEGIN");
        const targetCheck = await pgClient.query(
            "SELECT acc_id, account_number FROM accounts WHERE account_number = $1",
            [to_account_number],
        );
        if (targetCheck.rows.length === 0) {
            throw new ApiError(404, "Destination account not found");
        }
        const to_account_id = targetCheck.rows[0].acc_id;

        if (from_account_id === to_account_id) {
            throw new ApiError(
                400,
                "Cannot transfer funds to the same account",
            );
        }
        const firstId =
            from_account_id < to_account_id ? from_account_id : to_account_id;
        const secondId =
            from_account_id < to_account_id ? to_account_id : from_account_id;

        const lockQuery = await pgClient.query(
            "SELECT acc_id, balance FROM accounts WHERE acc_id = $1 OR acc_id = $2 ORDER BY acc_id FOR UPDATE",
            [firstId, secondId],
        );
        const accountsMap = new Map();
        lockQuery.rows.forEach((row) =>
            accountsMap.set(row.acc_id, parseFloat(row.balance)),
        );
        const sourceBalance = accountsMap.get(from_account_id);
        if (sourceBalance === undefined) {
            throw new ApiError(
                404,
                "Source account not found or access denied",
            );
        }

        const ownershipCheck = await pgClient.query(
            "SELECT 1 FROM accounts WHERE acc_id = $1 AND owner_id = $2",
            [from_account_id, user.user_id],
        );
        if (ownershipCheck.rows.length === 0) {
            throw new ApiError(403, "Access denied to source account");
        }

        if (sourceBalance < amount) {
            throw new ApiError(400, "Insufficient funds");
        }

        if (!accountsMap.has(to_account_id)) {
            throw new ApiError(404, "Destination account not found");
        }

        const updateSender = await pgClient.query(
            "UPDATE accounts SET balance = balance - $1 WHERE acc_id = $2 RETURNING balance",
            [amount, from_account_id],
        );
        await pgClient.query(
            "UPDATE accounts SET balance = balance + $1 WHERE acc_id = $2",
            [amount, to_account_id],
        );
        const txResult = await pgClient.query(
            "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4) RETURNING tran_id",
            [from_account_id, to_account_id, "TRANSFER", amount],
        );

        await pgClient.query("COMMIT");

        return {
            transfer_id: txResult.rows.tran_id,
            new_balance: updateSender.rows.balance,
        };
    } catch (e) {
        try {
            await pgClient.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
        }
        if (e instanceof ApiError) {
            throw e;
        }
        throw new ApiError(500, "Transfer transaction failed");
    } finally {
        pgClient.release();
    }
};

export default { deposit, withdraw, transfer };
