import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.middleware.js";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.config.js";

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

    const {userId} = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.userId = userId;
    return next();
});

export default authenticate;
