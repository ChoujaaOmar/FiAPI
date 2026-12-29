

import { AppError } from "../errors/AppError.js";
import { pool, query } from "../lib/postgres.js";

import { delCache, getOrSetCache } from "../lib/cache.js";
import { cacheKeys } from "../config/cacheKeys.js";

export const getUser = async (userId) => {
  const key = cacheKeys.user(userId);
  return getOrSetCache(
    key,

    async () => {
      const {
        rows: [user],
      } = await query(
        "SELECT first_name, last_name, cin ,num_accounts, email FROM users WHERE  user_id=$1",
        [userId],
      );
      if (!user) {
        throw new AppError(404, "User Not Found!", "NOT_FOUND");
      }
      let { rows: accounts } = await query(
        "SELECT nickname, rib, acc_id FROM accounts WHERE user_id=$1",
        [userId],
      );
      if (accounts.length !== 0) {
        accounts = accounts.map((acc) => ({
          nickname: acc.nickname,
          rib: acc.rib,
          accId: acc.acc_id,
        }));
      }

      return {
        fullName: user.first_name + " " + user.last_name,
        cin: user.cin,
        userId,
        email: user.email,
        numberAccounts: user.num_accounts,
        accounts,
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
