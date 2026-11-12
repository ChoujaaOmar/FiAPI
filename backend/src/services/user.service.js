const { query } = require("../config/postgres.config");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcrypt");




const register = async (full_name, email, cin, passwd) => {
    const saltRounds = 10;

    const password_hash = await bcrypt.hash(passwd, saltRounds);

    const result = await query(
        `INSERT INTO users (full_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email`,
        [full_name, email, cin, password_hash],
    );
    return  result.rows[0];
};

const login =async (email, passwd) => {

    const result = await query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    const isMatch = user
        ? await bcrypt.compare(passwd, user.password_hash)
        : false;
    if (!isMatch) {
        throw new ApiError(401, "Invalide Credentials!", "INVALIDE_FIELDS");
    }

    const token = jwt.sign(
        { user_id: user.user_id, email: user.email, full_name: user.full_name },
        process.env.JWT_SECRET,
        { expiresIn: "1d" },
    );

    return token;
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

const deleteUser = async (user, passwd) => {
    let result = await query(
        "SELECT password_hash FROM users WHERE user_id=$1 ",
        [user.user_id],
    );

    const isValide = await bycrpt.compare(
        passwd,
        result.rows[0].password_hash,
    );

    if (!isValide) {
        throw new ApiError(401, "Unauthorized!");
    }
    result = await query("DELEETE FROM users WHERE user_id=$2", [user.user_id]);

    if (result.affictedRows === 0) {
        throw new ApiError(404, "User not Found");
    }
    return true;
};

module.exports = { getUser, deleteUser, register, login };
