import { query, pool } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";

import generateAccountNumber from "../utils/numberGen.js";
import parseNumber from "../utils/parseNumber.js";

const generateValideAccountNumber = async (accountNumber="") => {
    try {
        let attempts = 0;
        const maxAttempts = 10;

        while (attempts < maxAttempts) {
            if (attempts !== 0 || accountNumber === "") {
                accountNumber = generateAccountNumber();
            }

            const results = await query(
                "SELECT account_number FROM accounts WHERE account_number=$1 ",
                [accountNumber],
            );
            console.log("results from acount.services: ", results.rows);
            if (results.rowCount !== 0 && attempts === 0) {
                throw new ApiError(400, "Try another account Number please!");
            }
            if (results.rowCount === 0) {
                return accountNumber;
            }

            attempts++;
        }

        throw new ApiError(
            500,
            "Unable to generate a unique account number. Please try again.",
        );
    } catch (error) {
        console.error(error);
        throw new ApiError(500, "Server error while creating account.");
    }
};

const createAccount = async (user, pin, account_number = "", balance=0) => {
    balance = parseNumber(balance);
    if (!balance) {
        throw new ApiError(400, "Balance must be a positive number!");
    }
    if(!pin){
         throw new ApiError(400, "A valide pin of 4 digits is required!");

    }
    const pin_hash = await bcrypt.hash(pin, 10);
    const client = await pool.connect();
   
    account_number = await generateValideAccountNumber(account_number);

    try {
        client.query("BEGIN");

        const results = await client.query(
            "INSERT INTO accounts (account_number, owner_id, pin_hash, balance) VALUES ($1, $2, $3, $4) RETURNING  acc_id",
            [account_number, user.user_id, pin_hash, balance],
        );
        const account = results.rows[0];
        if (balance !== 0) {
            await client.query(
                "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
                [null, account.acc_id, "DEPOSIT", balance],
            );
        }

        await client.query(
            "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1 RETURNING num_accounts",
            [user.user_id],
        );

        await client.query("COMMIT");
        const data = {
            acc_id: account.acc_id,
            account_number: account_number,
            balance: balance,
            status: "ACTIVE",
        }
        return data;
    } catch (e) {
        await client.query("ROLLBACK");
        console.log(e);
        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
};

const getAccount = async (user, acc_id) => {
    const results = await query(
        "SELECT account_number, balance, status FROM accounts WHERE acc_id=$1 AND owner_id=$2",
        [acc_id, user.user_id],
    );

    const account = results.rows[0];
    const data = {
        account_number: account.account_number,
        balance: account.balance,
        status: account.status,
        owner: user.full_name,
    };
    return data;
};

export default { createAccount, getAccount };
