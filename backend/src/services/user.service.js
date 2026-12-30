import { AppError } from "../errors/AppError.js";
import { query } from "../config/pool.js";

import { delCache, getOrSetCache } from "../lib/cache.js";
import { cacheKeys } from "../config/cacheKeys.js";
import bcrypt from "bcrypt";
import { env } from "../config/env.config.js";
export const getUser = async (userId) => {
  const key = cacheKeys.user(userId);
  return getOrSetCache(
    key,

    async () => {
      const { rows: userRows } = await query(
        "SELECT user_name, cin ,num_accounts, email FROM users WHERE  user_id=$1",
        [userId],
      );
      if (userRows.length === 0) {
        throw new AppError(404, "User Not Found!", "NOT_FOUND");
      }
      const user = userRows[0];

      let { rows: accountsRows } = await query(
        "SELECT nickname, rib, acc_id FROM accounts WHERE user_id=$1",
        [userId],
      );
      if (accountsRows.length !== 0) {
        accountsRows = accountsRows.map((acc) => ({
          nickname: acc.nickname,
          rib: acc.rib,
          accId: acc.acc_id,
        }));
      }

      return {
        userName: user.user_name,
        cin: user.cin,
        userId,
        email: user.email,
        numberAccounts: user.num_accounts,
        accounts: accountsRows,
      };
    },
    {
      ttlSeconds: 120,
      lockSeconds: 10,
      cacheNull: false,
    },
  );
};

export const deleteUser = async (userId) => {
  let { rows: accounts } = await query(
    "SELECT acc_id, balance FROM accounts WHERE user_id=$1",
    [userId],
  );
  if (accounts.length !== 0) {
    let NotEmptyAccounts = [];
    for (let account of accounts) {
      if (Number(account.balance) !== 0) {
        NotEmptyAccounts.push(account);
      }
    }
    if (NotEmptyAccounts.length !== 0) {
      throw new AppError(
        500,
        "We can't delete because there are accounts with money",
        undefined,
        NotEmptyAccounts,
      );
    }
    for (let account of accounts) {
      await query("DELETE FROM accounts WHERE acc_id=$1", [account.acc_id]);
    }
  }
  const { affectedRows: userDeleted } = await query(
    "DELETE FROM users WHERE user_id=$1",
    [userId],
  );
  if (userDeleted === 0) {
    throw new AppError(404, "User not Found");
  }

  await delCache(cacheKeys.user(userId));
  return true;
};

export const updateEmail = async (userId, email, password) => {
  const { rows: existingRows } = await query(
    `SELECT user_id, email, password_hash
     FROM users
     WHERE user_id = $1`,
    [userId],
  );
  if (existingRows.length === 0) {
    throw new AppError(404, "User not found.");
  }

  const user = existingRows[0];

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError(401, "Invalid password.");
  }

  if (user.email.toLowerCase() === email.toLowerCase()) {
    throw new AppError(
      400,
      "New email must be different from the current email.",
    );
  }

  const { rows: updatedRows } = await query(
    `UPDATE users
     SET email = $1
     WHERE user_id = $2
     RETURNING user_id, user_name, email, cin`,
    [email, userId],
  );
  if (updatedRows.length === 0) {
    throw new AppError(500, "Failed to update the Email.");
  }

  const updated = updatedRows[0];
  await delCache(cacheKeys.user(userId));
  return {
    userId: updated.user_id,
    userName: updated.user_name,
    email: updated.email,
    cin: updated.cin,
  };
};

export const updateUserName = async (userId, userName) => {
  const { rows: updatedRows } = await query(
    `UPDATE users
     SET user_name = $1
     WHERE user_id = $2
       AND LOWER(user_name) <> LOWER($1)
     RETURNING user_id, user_name, email, cin`,
    [userName, userId],
  );

  if (updatedRows.length === 0) {
    const { rows: existingRows } = await query(
      `SELECT 1 FROM users WHERE user_id = $1`,
      [userId],
    );
    if (existingRows.length === 0) {
      throw new AppError(404, "User not found.");
    }
    throw new AppError(
      400,
      "New name must be different from the current name.",
    );
  }

  const updated = updatedRows[0];
  await delCache(cacheKeys.user(userId));
  return {
    userId: updated.user_id,
    userName: updated.user_name,
    email: updated.email,
    cin: updated.cin,
  };
};


export const updatePassword = async (userId, currentPassword, newPassword) => {

  const { rows: existingRows } = await query(
    `SELECT user_id, password_hash
     FROM users
     WHERE user_id = $1`,
    [userId],
  );
  if (existingRows.length === 0) {
    throw new AppError(404, "User not found.");
  }

  const user = existingRows[0];

  const isCurrentValid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isCurrentValid) {
    throw new AppError(401, "Invalid current password.");
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.password_hash);
  if (isSamePassword) {
    throw new AppError(
      400,
      "New password must be different from the current password.",
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, env.SALT_ROUNDS);

  const { rows: updatedRows } = await query(
    `UPDATE users
     SET password_hash = $1
     WHERE user_id = $2
     RETURNING user_id`,
    [passwordHash, userId],
  );
  if (updatedRows.length === 0) {
    throw new AppError(500, "Failed to update password.");
  }

  await delCache(cacheKeys.user(userId));
  return { updated: true };
};
