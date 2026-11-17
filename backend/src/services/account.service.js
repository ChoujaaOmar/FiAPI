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
    if(!user || !user.user_id){
        throw new ApiError(401, "Unauthorized user context");
    }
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

        let accountInserted = await client.query(
            "INSERT INTO accounts (account_number, owner_id, pin_hash, balance) VALUES ($1, $2, $3, $4) RETURNING  acc_id, account_number, balance, status",
            [account_number, user.user_id, pin_hash, balance],
        );
       if (accountInserted.rows.length === 0) {
            throw new ApiError(500, "Failed to create the account.");
       }
     const  account  = accountInserted.rows[0];

        if (balance !== 0) {
            await client.query(
                "INSERT INTO transactions (from_account_id, to_account_id, type, amount) VALUES ($1, $2, $3, $4)",
                [null, account.acc_id, "DEPOSIT", balance],
            );
        }
       const numberOfAccounts = await client.query(
            "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1 RETURNING num_accounts",
            [user.user_id],
        );
        if(numberOfAccounts.rows.length === 0){
            throw new ApiError(500, "Failed to update the number of accounts for the user.");
        }

        await client.query("COMMIT");
        const data = {
            ...account,
            number_of_accounts: numberOfAccounts.rows[0].num_accounts,
        }
        return data;
    } catch (e) {
        try{
        await client.query("ROLLBACK");

        }catch(rollbackError){
            console.error("Rollback failed:", rollbackError);
        }
        if(e instanceof ApiError){
            throw e;
        }
        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
};

const getAccount = async (user, acc_id) => {

    if(!acc_id){
        throw new ApiError(400, "Account ID is required");
    }
    if(!user){
        throw new ApiError(401, "Unauthorized user context");
    }

    const results = await query(
        "SELECT account_number, balance, status FROM accounts WHERE acc_id=$1 AND owner_id=$2",
        [acc_id, user.user_id],
    );

    const account = results.rows[0];
    if(!account){
        throw new ApiError(404, "Account not found");
    }
    const data = {
        account_number: account.account_number,
        balance: account.balance,
        status: account.status,
        owner: user.full_name,
    };

    return data;
};

export default { createAccount, getAccount };
