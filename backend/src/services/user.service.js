import ApiError from "../utils/ApiError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { query } from "../config/postgres.config.js";
import env from "../config/env.config.js";
import parseNumber from "../utils/parseNumber.js";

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

const login = async (email, password) => {
    const {
        rows: [user],
    } = await query(
        "SELECT user_id, first_name, last_name, password_hash FROM users WHERE email = $1",
        [email],
    );
    if (!user) {
        throw new ApiError(404, "User not found!");
    }
    const isValide = await bcrypt.compare(password, user.password_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid Credentials!", "INVALID_CREDENTIALS");
    }

    const accessToken = jwt.sign(
        {
            userId: user.user_id,
            email,
            fullName: `${user.first_name} ${user.last_name}`,
        },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
    );
    const refreshToken = jwt.sign(
        {
            userId: user.user_id,
            email,
            fullName: `${user.first_name} ${user.last_name}`,
        },
        env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" },
    );

    return { accessToken, refreshToken };
};

const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        throw new ApiError(401, "No Refresh token, try login!");
    }
    const { userId, email, fullName } = jwt.verify(
        refreshToken,
        env.JWT_REFRESH_SECRET,
    );
    const accessToken = jwt.sign(
        {
            userId,
            email,
            fullName,
        },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
    );
    return { accessToken };
};
const getUser = async ({ email, userId }) => {
    const {
        rows: [user],
    } = await query(
        "SELECT first_name, last_name, cin ,num_accounts FROM users WHERE email=$1 AND user_id=$2",
        [email, userId],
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
            email,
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
                "We can't delete because there are accounts with money",undefined,NotEmptyAccounts,
            );
        }
        for (let account of accounts) {
            await query("DELETE FROM accounts WHERE acc_id=$1", [
                account.acc_id,
            ]);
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
