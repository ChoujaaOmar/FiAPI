import { query, pool } from "../config/postgres.config.js";
import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import generateRib from "../utils/generateRib.js";
import extractAcccountNumber from "../utils/extractAccountNumber.js";
import generatePin from "../utils/generatePin.js";
import parseNumber from "../utils/parseNumber.js";
const createAccount = async (
    user,
    balance = 0,
    nickname,
    currency,
) => {
    const pin = generatePin()
    const pinHash = await bcrypt.hash(pin, 10);
    const rib = await generateRib();
    const client = await pool.connect();
    try {
        client.query("BEGIN");

        let {
            rows: [{acc_id : accId}],
        } = await client.query(
            "INSERT INTO accounts ( nickname, user_id, rib,currency, pin_hash, balance) VALUES ($1, $2, $3, $4, $5,$6) RETURNING  acc_id",
            [nickname, user.userId, rib, currency, pinHash, balance],
        );
        if (!accId) {
            throw new ApiError(500, "Failed to create the account.");
        }

        if (balance !== 0) {
            await client.query(
                "INSERT INTO transactions (sender_acc_id, receiver_acc_id, type, amount) VALUES ($1, $2, $3, $4)",
                [null, accId, "DEPOSIT", balance],
            );
        }
        await client.query(
            "UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1",
            [user.userId],
        );

        await client.query("COMMIT");
        const data = {
            accId,
            nickname,
            pin,
            accNumber: extractAcccountNumber(rib),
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
        console.log(e)
        throw new ApiError(500, "failed to create the account!");
    } finally {
        client.release();
    }
};

const getAccount = async (user, accId) => {
    const {
        rows: [account],
    } = await query(
        "SELECT rib, balance, nickname, currency FROM accounts WHERE acc_id=$1 AND user_id=$2",
        [accId, user.userId],
    );
    if (!account) {
        throw new ApiError(404, "Account not found");
    }
    const data = {
        accId,
        fullName: user.fullName,
        accNumber: extractAcccountNumber(account.rib),
        ...account,
    };

    return data;
};

const deleteAccount = async (user, accId, pin) => {
 const {
     rows: [account],
 } = await query(
     "SELECT balance, pin_hash FROM accounts WHERE acc_id=$1 AND user_id=$2",
     [accId, user.userId],
    );
    if (!account) {
        throw new ApiError(404, "Account not found");
    }
    const isPinValid = await bcrypt.compare(pin, account.pin_hash);
    if (!isPinValid) {
        throw new ApiError(400, "Invalid pin");
    }
 if (parseNumber(account.balance) !== 0) {
     throw new ApiError(400, "This account contains money");
 }
    const {rows: [{nickname: deletedAccount}]} = await query(
        "DELETE FROM accounts WHERE acc_id=$1 AND user_id=$2 RETURNING nickname",
        [accId, user.userId],
    );
    return deletedAccount;
};

export default { createAccount, getAccount , deleteAccount};
