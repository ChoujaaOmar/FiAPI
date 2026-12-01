import env from "../config/env.config.js";
import generateNDigits from "./generateNdigits.js";
import { query } from "../config/postgres.config.js";
import crypto from "crypto"
import asyncHandler from "../middlewares/asyncHandler.middleware.js";
const generateRib =asyncHandler( async () => {
    let attempts = 0;
    const maxAttempts = 10;
    let rib = "";
    let accountNumber = "";
    const { BRANCH_CODE, BANK_CODE } = env;
    const CKECK_KEY = String(crypto.randomInt(0, 100)).padStart(
        2,
        "0",
    );
    while (attempts < maxAttempts) {
        accountNumber =  generateNDigits(16);
        
        rib = BANK_CODE + BRANCH_CODE + accountNumber + CKECK_KEY;
   
        const { rowCount } = await query(
            "SELECT rib FROM accounts WHERE rib=$1 ",
            [rib],
        );

        if (rowCount === 0) {
            return rib;
        }

        attempts++;
    }

    throw new ApiError(
        500,
        "Unable to generate a unique RIB. Please try again.",
    );
});

export default generateRib;
