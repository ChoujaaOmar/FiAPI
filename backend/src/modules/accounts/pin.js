import crypto from "crypto";
import bcrypt from "bcrypt";

import { query } from "../../db/pool.js";
import { AppError } from "../../errors/AppError.js";

export function generatePin() {
  let result = String(crypto.randomInt(1, 10));

  for (let i = 0; i < 3; i++) {
    const digit = crypto.randomInt(0, 10);
    result += digit;
  }
  return result;
}

export const verifyPin = async (userId, accId, pin) => {
  if (!pin) {
    throw new AppError(400, "Pin is required!");
  }
  if (!accId) {
    throw new AppError(400, "Account Id is missing!");
  }
  const results = await query("SELECT pin_hash FROM accounts WHERE user_id=$1 AND acc_id= $2", [userId,
    accId,
  ]);

  if (results.rows.length === 0) {
    throw new AppError(404, "The account not found!");
  }
  const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
  if (!isValide) {
    throw new AppError(401, "Invalid Pin!");
  }
  return true;
};
