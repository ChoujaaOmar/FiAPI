const jwt = require("jsonwebtoken");
const asyncHandler = require("./asyncHandler.middleware");
const ApiError = require("../utils/ApiError");
const authenticate = asyncHandler((req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
       
        throw new ApiError(
            401,
            "Access token is missing or invalid!",
            "INVALIDE_TOKEN",
        );
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
});

module.exports = authenticate;
