import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.middleware.js";
import ApiError from "../utils/ApiError.js";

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

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    return next();
});

export default authenticate;
