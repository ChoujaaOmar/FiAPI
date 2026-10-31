const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { query } = require("../config/dbConnections");
const send = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const register = asyncHandler(async (req, res, next) => {
    const { full_name, email, cin, password } = req.body;

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);
    const result = await query(
        `INSERT INTO users (full_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email`,
        [full_name, email, cin, password_hash],
    );

    return send(res, {
        status: 201,
        data: result.rows[0],
        message: `Successfully Created the user ${full_name}.`,
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    console.log("I'm in the atuhcontroller login :  ", req.body);
    const result = await query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    const isMatch = user
        ? await bcrypt.compare(password, user.password_hash)
        : false;
    if (!isMatch) {
        throw new ApiError(401, "Invalide Credentials!", "INVALIDE_FIELDS");
    }
  

    const token = jwt.sign(
        { user_id: user.user_id, email: user.email, full_name: user.full_name },
        process.env.JWT_SECRET,
        { expiresIn: "1d" },
    );

    return send(res, {
        status: 200,
        data: {
            token,
        },
        message: "seccussfully login!",
    });
});

module.exports = { register, login };
