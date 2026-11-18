import ApiError from "../utils/ApiError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

import { query } from "../config/postgres.config.js";
import env from "../config/env.config.js";

const register = async (full_name, email, cin, password) => {
    if(!full_name || !email || !cin || !password){
        throw new ApiError(400, "All fields are required!");
    }

    const saltRounds = 10;

    const password_hash = await bcrypt.hash(password, saltRounds);

    const insertedUser = await query(
        `INSERT INTO users (full_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email`,
        [full_name, email, cin, password_hash],
    );
    if(insertedUser.rows.length === 0){
        throw new ApiError(500, "Failed to register the user.");
    }
    return insertedUser.rows[0];
};


const login = async (email, password) => {

    if(!email || !password){
        throw new ApiError(400, "Email and password are required!");
    }

    const seletedUser = await query("SELECT user_id, email, full_name, password_hash FROM users WHERE email = $1", [email]);
    const user = seletedUser.rows[0];
    if (!user) {
        throw new ApiError(404, "User not found!");
    }
    const isValide =  await bcrypt.compare(password, user.password_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid Credentials!", "INVALID_CREDENTIALS");
    }

    const access_token = jwt.sign(
        { user_id: user.user_id, email: user.email, full_name: user.full_name },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
    );
    const refresh_token = jwt.sign(
        { user_id: user.user_id, email: user.email, full_name: user.full_name },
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
        "SELECT full_name, cin ,num_accounts, is_active FROM users WHERE email=$1 AND user_id=$2 AND is_active=$3",
        [user.email, user.user_id, true],
    );
    const accountData = await query(
        "SELECT account_number, acc_id FROM accounts WHERE owner_id=$1",
        [user.user_id],
    );
    if (userData.rows[0]) {
        return {
            user_id: user.user_id,
            email: user.email,
            ...userData.rows[0],
            accounts: accountData.rows,
        };
    }
    throw new ApiError(404, "User Not Found!", "NOT_FOUND");
};

const deleteUser = async (user, password) => {
    if(!user || !user.user_id ){
        throw new ApiError(400, "Invalid user data!");
    }
    let seletedpassword = await query(
        "SELECT password_hash FROM users WHERE user_id=$1 ",
        [user.user_id],
    );
    if(seletedpassword.rows.length === 0){
        throw new ApiError(404, "User not found!");
    }
    const passwordHash = seletedpassword.rows[0].password_hash;

    const isValide = await bcrypt.compare(password, passwordHash);

    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
   const deletedUser = await query("DELETE FROM users WHERE user_id=$1", [user.user_id]);

    if (deletedUser.affectedRows === 0) {
        throw new ApiError(404, "User not Found");
    }
    return true;
};

export default { getUser, deleteUser, register, login, refreshAccessToken };
