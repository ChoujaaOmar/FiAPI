import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import { AppError } from "../errors/AppError.js";
import { pool, query } from "../config/pool.js";
import { env } from "../config/env.config.js";

const sha256 = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const register = async (userName, email, cin, password) => {
  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const { rows: userRows } = await query(
    `INSERT INTO users (user_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id`,
    [userName, email, cin, passwordHash],
  );

  if (userRows.length === 0) {
    throw new AppError(500, "Failed to register the user.");
  }

  const { user_id: userId } = userRows[0];
  return {
    userId,
    userName,
    email,
    cin,
  };
};

export const login = async (email, password, oldRefreshToken) => {
  const {
    rows: [user],
  } = await query("SELECT user_id, password_hash FROM users WHERE email = $1", [
    email,
  ]);
  if (!user) {
    throw new AppError(404, "User not found!");
  }
  const { password_hash: passwordHash, user_id: userId } = user;
  const isValide = await bcrypt.compare(password, passwordHash);
  if (!isValide) {
    throw new AppError(401, "Invalid Credentials!", "INVALID_CREDENTIALS");
  }

  const accessToken = jwt.sign(
    {
      userId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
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

    if (err instanceof AppError) {
      throw err;
    }

    throw new AppError(500, "An internal error occurred.");
  } finally {
    pgClient.release();
  }
};

export const logout = async (refreshToken) => {
  if (refreshToken) {
    const hash = sha256(refreshToken);
    await query(
      "UPDATE refresh_tokens SET revoked_at = now(), revoked_reason = 'logout' WHERE token_hash = $1",
      [hash],
    );
  }
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError(401, "Invalid Refresh token, try login!");
  }
  const tokenHash = sha256(refreshToken);
  const {
    rows: [user],
  } = await query(
    "SELECT user_id FROM refresh_tokens WHERE token_hash=$1 AND expires_at > now() AND revoked_at IS NULL",
    [tokenHash],
  );
  if (!user) {
    throw new AppError(401, "This Token is Invalid or expired, try login!");
  }
  const { userId } = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  const accessToken = jwt.sign(
    {
      userId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );
  return { accessToken };
};
