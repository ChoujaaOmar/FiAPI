import { verifyPin } from "../accounts/pin.js";

import { pool } from "../../db/pool.js";
import { AppError } from "../../errors/AppError.js";
import { delCache } from "../../redis/cache.js";
import { cacheKeys } from "../../redis/keys.js";

export const deposit = async (userId, accId, amount, pin) => {
  await verifyPin(userId, accId, pin);
  const pgClient = await pool.connect();

  try {
    await pgClient.query("BEGIN");
    const { rows } = await pgClient.query(
      "UPDATE accounts SET balance= balance + $1 WHERE acc_id=$2 AND user_id=$3 RETURNING balance",
      [amount, accId, userId],
    );
    if (rows.length === 0) {
      throw new AppError(404, "Account not found or access denied");
    }
    const newBalance = parseFloat(rows[0].balance);

    await pgClient.query(
      "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
      [null, accId, "DEPOSIT", amount],
    );

    await pgClient.query("COMMIT");

    await delCache(
      cacheKeys.user(userId),
      cacheKeys.userAccount(userId, accId),
    );
    return { newBalance };
  } catch (err) {
    try {
      await pgClient.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(500, "Deposit transaction failed");
  } finally {
    pgClient.release();
  }
};

export const withdraw = async (userId, accId, amount, pin) => {
  await verifyPin(userId, accId, pin);
  const pgClient = await pool.connect();

  try {
    await pgClient.query("BEGIN");
    const { rows } = await pgClient.query(
      "SELECT balance FROM accounts WHERE acc_id = $1 AND user_id = $2 FOR UPDATE",
      [accId, userId],
    );
    if (rows.length === 0) {
      throw new AppError(404, "Account not found or access denied");
    }

    const currentBalance = parseFloat(rows[0].balance);
    if (currentBalance < amount) {
      throw new AppError(400, "Insufficient funds");
    }

    const {
      rows: [{ balance: newBalance }],
    } = await pgClient.query(
      "UPDATE accounts SET balance= balance - $1 WHERE acc_id=$2 AND user_id=$3 AND balance >= $1 RETURNING balance",
      [amount, accId, userId],
    );

    await pgClient.query(
      "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
      [accId, null, "WITHDRAWAL", amount],
    );

    await pgClient.query("COMMIT");

    await delCache(
      cacheKeys.user(userId),
      cacheKeys.userAccount(userId, accId),
    );
    return { newBalance };
  } catch (err) {
    try {
      await pgClient.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }

    if (err instanceof AppError) {
      throw err;
    }

    throw new AppError(
      500,
      "An internal error occurred during the withdrawal.",
    );
  } finally {
    pgClient.release();
  }
};

export const transfer = async (
  senderId,
  senderAccountId,
  receiverRib,
  amount,
  pin,
) => {
  await verifyPin(senderId, senderAccountId, pin);
  const pgClient = await pool.connect();

  try {
    await pgClient.query("BEGIN");

    const { rows : receiverRows } = await pgClient.query(
      "SELECT acc_id , user_id FROM accounts WHERE rib = $1",
      [receiverRib],
    );
    if (receiverRows.length === 0) {
      throw new AppError(404, "Destination account not found");
    }
    const { acc_id: receiverAccountId, user_id: receiverId } = receiverRows[0];

    if (senderAccountId === receiverAccountId) {
      throw new AppError(400, "Cannot transfer funds to the same account");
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
      throw new AppError(404, "Source account not found or access denied");
    }

    const ownershipCheck = await pgClient.query(
      "SELECT 1 FROM accounts WHERE acc_id = $1 AND user_id = $2",
      [senderAccountId, senderId],
    );
    if (ownershipCheck.rows.length === 0) {
      throw new AppError(403, "Access denied to source account");
    }

    if (sourceBalance < amount) {
      throw new AppError(400, "Insufficient funds");
    }

    if (!accountsMap.has(receiverAccountId)) {
      throw new AppError(404, "Destination account not found");
    }

    const {
      rows: [{ balance: newBalance }],
    } = await pgClient.query(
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

    await delCache(
      cacheKeys.userAccount(senderId, senderAccountId),
      cacheKeys.userAccount(receiverId, receiverAccountId),
      cacheKeys.user(senderId),
      cacheKeys.user(receiverId),
    );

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
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(500, "Transfer transaction failed");
  } finally {
    pgClient.release();
  }
};
