import ApiError from "../utils/ApiError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

import { query } from "../config/postgres.config.js";
import env from "../config/env.config.js";

const register = async (
    first_name, last_name, email, cin, password) => {
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const insertedUser = await query(
        `INSERT INTO users (first_name, last_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id`,
        [first_name, last_name, email, cin, password_hash],
    );
    if(insertedUser.rows.length === 0){
        throw new ApiError(500, "Failed to register the user.");
    }
    return insertedUser.rows[0];
};


const login = async (email, password) => {

    const seletedUser = await query("SELECT user_id, email, first_name, last_name, password_hash FROM users WHERE email = $1", [email]);
    const user = seletedUser.rows[0];
    if (!user) {
        throw new ApiError(404, "User not found!");
    }
    const isValide =  await bcrypt.compare(password, user.password_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid Credentials!", "INVALID_CREDENTIALS");
    }

    const access_token = jwt.sign(
        { user_id: user.user_id, email: user.email, full_name: `${user.first_name} ${user.last_name}` },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
    );
    const refresh_token = jwt.sign(
        {
            user_id: user.user_id,
            email: user.email,
            full_name: `${user.first_name} ${user.last_name}`,
        },
        env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" },
    );
    

    return { access_token, refresh_token };
};


const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        throw new ApiError(400, "Refresh token is required!");
    }
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    const accessToken = jwt.sign(
        {
            user_id: decoded.user_id,
            email: decoded.email,
            full_name: decoded.full_name,
        },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
    );
    return accessToken;
};
const getUser = async (user) => {
    const userData = await query(
        "SELECT first_name, last_name, cin ,num_accounts FROM users WHERE email=$1 AND user_id=$2",
        [user.email, user.user_id],
    );
    const accountData = await query(
        "SELECT nackname, rib, acc_id FROM accounts WHERE user_id=$1",
        [user.user_id],
    );
    if (userData.rows[0]) {
        return {
            ...userData.rows[0], 
            user_id: user.user_id,
            email: user.email,
            accounts: accountData.rows,
        };
    }
    throw new ApiError(404, "User Not Found!", "NOT_FOUND");
};

const deleteUser = async (user, password) => {
  
    let {rows: [{password_hash: passwordHash}]} = await query(
        "SELECT password_hash FROM users WHERE user_id=$1",
        [user.user_id],
    );
    if(!passwordHash){
        throw new ApiError(404, "User not found!");
    }
    const isValide = await bcrypt.compare(password, passwordHash);
    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
   const {affectedRows : numDeleted} = await query("DELETE FROM users WHERE user_id=$1", [user.user_id]);

    if (numDeleted === 0) {
        throw new ApiError(404, "User not Found");
    }
    return true;
};

export default { getUser, deleteUser, register, login, refreshAccessToken };
