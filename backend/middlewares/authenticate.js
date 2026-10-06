// middleware/authenticate.js
const jwt = require("jsonwebtoken");
const send = require("../utils/response");
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            console.log(authHeader);
            return send(res, {
                status: 401,
                message: "Access token is missing or invalid! ",
                success: false,
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();
    } catch (error) {
        return send(res, {
            status: 401,
            message: "Invalid or expired token",
            success: false,
        });
    }
};

module.exports = authenticate;
