import ApiError from "../utils/ApiError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { pool, query } from "../config/postgres.config.js";
import env from "../config/env.config.js";
import parseNumber from "../utils/parseNumber.js";
import sha256 from "../utils/sha256.js";

const register = async (firstName, lastName, email, cin, password) => {
  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const {
    rows: [{ user_id: userId }],
  } = await query(
    `INSERT INTO users (first_name, last_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id`,
    [firstName, lastName, email, cin, passwordHash],
  );
  if (!userId) {
    throw new ApiError(500, "Failed to register the user.");
  }
  return {
    userId,
    fullName: firstName + " " + lastName,
    email,
    cin,
  };
};

const login = async (email, password, oldRefreshToken) => {
  const {
    rows: [user],
  } = await query("SELECT user_id, password_hash FROM users WHERE email = $1", [
    email,
  ]);
  if (!user) {
    throw new ApiError(404, "User not found!");
  }
  const { password_hash: passwordHash, user_id: userId } = user;
  const isValide = await bcrypt.compare(password, passwordHash);
  if (!isValide) {
    throw new ApiError(401, "Invalid Credentials!", "INVALID_CREDENTIALS");
  }

  const accessToken = jwt.sign(
    {
      userId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "1d" }, //back to 15m
  );
  const refreshToken = jwt.sign(
    {
      userId,
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" },
  );

  const refreshTokenHash = sha256(refreshToken);

  const pgClient = await pool.connect();
  try {
    await pgClient.query("BEGIN");
    const {
      rows: [{ token_id: tokenId }],
    } = await pgClient.query(
      "INSERT INTO refresh_tokens (user_id, token_hash, expires_at ) VALUES ($1, $2, now() + interval '7 days') RETURNING token_id",
      [userId, refreshTokenHash],
    );
    if (oldRefreshToken) {
      const oldtokenHash = sha256(oldRefreshToken);
        console.log("old refrech token ", oldRefreshToken);
        console.log("new refrech token ", refreshToken);

      await pgClient.query(
        "UPDATE refresh_tokens SET replaced_by_token_id=$3, revoked_at= now(), revoked_reason = 'rotated' WHERE user_id=$1 AND token_hash=$2 AND replaced_by_token_id IS NULL",
        [userId, oldtokenHash, tokenId],
      );
    }

    pgClient.query("COMMIT");

    return { accessToken, refreshToken };
  } catch (err) {
    try {
      await pgClient.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }

    if (err instanceof ApiError) {
      throw err;
    }
    // console.log(err);

    throw new ApiError(500, "An internal error occurred.");
  } finally {
    pgClient.release();
  }
};

const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Invalid Refresh token, try login!");
  }
  //   console.log("current refresh:", refreshToken)
  const tokenHash = sha256(refreshToken);
  const {
    rows: [user],
  } = await query(
    "SELECT user_id FROM refresh_tokens WHERE token_hash=$1 AND expires_at > now() AND revoked_at IS NULL",[tokenHash]
  );
  if (!user) {
    throw new ApiError(401, "This Token is Invalid or expired, try login!");
  }
  const { userId } = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  const accessToken = jwt.sign(
    {
      userId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "1d" }, //back to 15m
  );
  return { accessToken };
};
const getUser = async (userId) => {
  const {
    rows: [user],
  } = await query(
    "SELECT first_name, last_name, cin ,num_accounts, email FROM users WHERE  user_id=$1",
    [userId],
  );
  if (!user) {
    throw new ApiError(404, "User not found!");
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

  if (user) {
    return {
      fullName: user.first_name + " " + user.last_name,
      cin: user.cin,
      userId,
      email: user.email,
      numberAccounts: user.num_accounts,
      accounts,
    };
  }
  throw new ApiError(404, "User Not Found!", "NOT_FOUND");
};

const deleteUser = async (userId) => {
  //try deleting all his accounts if they don't have any money.
  let { rows: accounts } = await query(
    "SELECT acc_id, balance FROM accounts WHERE user_id=$1",
    [userId],
  );
  if (accounts.length !== 0) {
    // accounts.forEach(account => {
    //     if(parseNumber(account.balance)!==0){
    //         console.log(account, parseNumber(account.balance))

    //     }
    // })
    let NotEmptyAccounts = [];
    for (let account of accounts) {
      if (parseNumber(account.balance) !== 0) {
        NotEmptyAccounts.push(account);
      }
    }
    if (NotEmptyAccounts.length !== 0) {
      throw new ApiError(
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
  //if one has money, throw an error
  const { affectedRows: userDeleted } = await query(
    "DELETE FROM users WHERE user_id=$1",
    [userId],
  );
  if (userDeleted === 0) {
    throw new ApiError(404, "User not Found");
  }
  return true;
};

export default { getUser, deleteUser, register, login, refreshAccessToken };
