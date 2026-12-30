import crypto from "crypto";

import {env} from "../config/env.config.js";
import { query } from "../config/pool.js";
import { AppError } from "../errors/AppError.js";
export function generateDigits(Num = 16) {
  let result = String(crypto.randomInt(1, 10));

  for (let i = 0; i < Num - 1; i++) {
    const digit = crypto.randomInt(0, 10);
    result += digit;
  }
  return result;
}

export const generateRib = async () => {
  let attempts = 0;
  const maxAttempts = 10;
  let rib = "";
  let accountNumber = "";
  const { BRANCH_CODE, BANK_CODE } = env;
  while (attempts < maxAttempts) {
    const CKECK_KEY = String(crypto.randomInt(0, 100)).padStart(2, "0");
    accountNumber = generateDigits(16);

    rib = BANK_CODE + BRANCH_CODE + accountNumber + CKECK_KEY;

    const { rowCount } = await query("SELECT rib FROM accounts WHERE rib=$1 ", [
      rib,
    ]);

    if (rowCount === 0) {
      return rib;
    }

    attempts++;
  }

  throw new AppError(500, "Unable to generate a unique RIB. Please try again.");
};
