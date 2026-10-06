const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { query } = require("../config/dbConnections");
const send = require("../utils/response");
const idempontencyHandler = require("../utils/idempontencyHandler");

const register = async (req, res, next) => {
    const { full_name, email, cin, password } = req.body;
    try {
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);
        const result = await query(
            `INSERT INTO users (full_name, email, cin, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email`,
            [full_name, email, cin, password_hash],
        );

        // await idempontencyHandler(req, "completed", {
        //     status: 200,
        //     body: result.rows[0],
        // });

        return send(res, {
            status: 201,
            data: result.rows[0],
            message: `Successfully Created the user ${full_name}.`,
        });
    } catch (error) {
        return next(error);
    }
};

const login = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const result = await query("SELECT * FROM users WHERE email = $1", [
            email,
        ]);
        const user = result.rows[0];

        if (!user) {
            return res
                .status(401)
                .json({ success: false, message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res
                .status(401)
                .json({ success: false, message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { user_id: user.user_id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" },
        );

        return send(res, {status: 200, data: {token}, message: "seccussfully login!"})
    } catch (error) {
        return next(error);
    }
};


module.exports = { register, login };
