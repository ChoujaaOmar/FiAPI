import bcrypt from "bcrypt";

import { pool, query } from "../config/pool.js";
import { AppError } from "../errors/AppError.js";
import { generateRib } from "./rib.service.js";
import { generatePin } from "./pin.service.js";
import { delCache, getOrSetCache } from "../lib/cache.js";
import { cacheKeys } from "../config/cacheKeys.js";
import { env } from "../config/env.config.js";
function extractAcccountNumber(rib) {
  return rib.slice(6, 22);
}

export const createAccount = async (
  userId,
  balance = 0,
  nickname,
  currency,
) => {
  const pin = generatePin();
  const pinHash = await bcrypt.hash(pin, env.SALT_ROUNDS);
  const rib = await generateRib();
  const client = await pool.connect();
  try {
    client.query("BEGIN");

    let {
      rows: [{ acc_id: accId }],
    } = await client.query(
      "INSERT INTO accounts ( nickname, user_id, rib,currency, pin_hash, balance) VALUES ($1, $2, $3, $4, $5,$6) RETURNING  acc_id",
      [nickname, userId, rib, currency, pinHash, balance],
    );
    if (!accId) {
      throw new AppError(500, "Failed to create the account.");
    }

    if (balance !== 0) {
      await client.query(
        "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
        [null, accId, "DEPOSIT", balance],
      );
    }
    await client.query(
      "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1",
      [userId],
    );

    await client.query("COMMIT");
    await delCache(cacheKeys.user(userId));
    const data = {
      accId,
      nickname,
      pin,
      accNumber: extractAcccountNumber(rib),
      rib,
      balance,
      currency,
    };
    return data;
  } catch (e) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }
    if (e instanceof AppError) {
      throw e;
    }
    console.log(e);
    throw new AppError(500, "failed to create the account!");
  } finally {
    client.release();
  }
};

export const getAccount = async (userId, accId) => {
  const key = cacheKeys.userAccount(userId, accId);
  return getOrSetCache(
    key,

    async () => {
      const {
        rows: [account],
      } = await query(
        "SELECT rib, balance, nickname, currency FROM accounts WHERE acc_id=$1 AND user_id=$2",
        [accId, userId],
      );
      if (!account) {
        throw new AppError(404, "Account not found");
      }
      const data = {
        accId,
        accNumber: extractAcccountNumber(account.rib),
        ...account,
      };

      return data;
    },
    {
      ttlSeconds: 50,
      lockSeconds: 10,
    },
  );
};

export const deleteAccount = async (userId, accId) => {
  const pgClient = await pool.connect();

  try {
    await pgClient.query("BEGIN");

    const {
      rows: [account],
    } = await pgClient.query(
      "SELECT balance FROM accounts WHERE acc_id=$1 AND user_id=$2",
      [accId, userId],
    );

    if (!account) {
      throw new AppError(404, "Account not found");
    }

    if (Number(account.balance) !== 0) {
      throw new AppError(400, "This account contains money");
    }
    await pgClient.query(
      "DELETE FROM transactions WHERE (sender_acc_id=$1 OR receiver_acc_id=$1) AND type!='TRANSFER'",
      [accId],
    );

    const {
      rows: [{ nickname }],
    } = await pgClient.query(
      "DELETE FROM accounts WHERE acc_id=$1 AND user_id=$2 RETURNING nickname",
      [accId, userId],
    );
    await pgClient.query(
      "UPDATE users SET num_accounts= num_accounts -1 WHERE user_id=$1 AND num_accounts > 0",
      [userId],
    );

    await pgClient.query("COMMIT");
    await delCache(
      cacheKeys.userAccount(userId, accId),
      cacheKeys.user(userId),
    );
    return nickname;
  } catch (e) {
    try {
      await pgClient.query("ROLLBACK");
    } catch (e) {
      console.log("failed to rollback: ", e);
      throw new AppError(500, "failed to RollBack");
    }
    if (e instanceof AppError) {
      throw e;
    }
    throw new AppError(500, "Failed to Delete Account!");
  } finally {
    pgClient.release();
  }
};
