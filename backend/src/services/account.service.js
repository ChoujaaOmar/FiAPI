import { query, pool } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import generateRib from "../utils/generateRib.js";
import extractAcccountNumber from "../utils/extractAccountNumber.js";
const createAccount = async (
    user,
    pin,
    balance = 0,
    nickname,
    currency,
) => {
    const pin_hash = await bcrypt.hash(pin, 10);
    const rib = await generateRib();
    const client = await pool.connect();
    try {
        client.query("BEGIN");

        let {
            rows: [account],
        } = await client.query(
            "INSERT INTO accounts ( nickname, user_id, rib,currency, pin_hash, balance) VALUES ($1, $2, $3, $4, $5,$6) RETURNING  acc_id",
            [nickname, user.user_id, rib, currency, pin_hash, balance],
        );
        if (!account) {
            throw new ApiError(500, "Failed to create the account.");
        }

        if (balance !== 0) {
            await client.query(
                "INSERT INTO transactions (sender_acc_id, reciever_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
                [null, account.acc_id, "DEPOSIT", balance],
            );
        }
        await client.query(
            "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1",
            [user.user_id],
        );

        await client.query("COMMIT");
        const data = {
            ...account,
            nickname,
            user: user.full_name,
            acc_number: extractAcccountNumber(rib),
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
        if (e instanceof ApiError) {
            throw e;
        }
        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
};

const getAccount = async (user, acc_id) => {
    const {
        rows: [account],
    } = await query(
        "SELECT rib, balance, nickname, currency FROM accounts WHERE acc_id=$1 AND user_id=$2",
        [acc_id, user.user_id],
    );
    if (!account) {
        throw new ApiError(404, "Account not found");
    }
    const data = {
        acc_id,
        user: user.full_name,
        acc_number: extractAcccountNumber(account.rib),
        ...account,
    };

    return data;
};

export default { createAccount, getAccount };
