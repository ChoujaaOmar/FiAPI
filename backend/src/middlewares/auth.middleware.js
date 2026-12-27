import jwt from "jsonwebtoken";
import {asyncHandler} from "./asyncHandler.middleware.js";
import { AppError } from "../errors/AppError.js";
import {env} from "../config/env.config.js";

export const authenticate = asyncHandler((req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(
      401,
      "Access token is missing or invalid!",
      "INVALIDE_TOKEN",
    );
  }

  const token = authHeader.split(" ")[1];

  const { userId } = jwt.verify(token, env.JWT_ACCESS_SECRET);
  req.userId = userId;
  return next();
});

