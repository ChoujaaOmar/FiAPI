import { UniqueDirectiveNamesRule } from "graphql";
import ApiError from "../utils/ApiError.js";

import formatZodError from "../utils/formatZodError.js";
import asyncHandler from "./asyncHandler.middleware.js";

export function validateBody(schema) {
  return asyncHandler((req, res, next) => {
    const data = req.body;
    if (!data) {
      throw new ApiError(
        400,
        "Request body is not provided!",
        "VALIDATION_ERROR",
      );
    }
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors = formatZodError(result.error);
      throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR", errors);
    }
    req.body = result.data;
    next();
  });
}
export function validateParams(schema) {
  return asyncHandler((req, res, next) => {
    const data = req.params;
    if (!data) {
      throw new ApiError(
        400,
        "Request body is not provided!",
        "VALIDATION_ERROR",
      );
    }
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors = formatZodError(result.error);
      throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR", errors);
    }
    req.params = result.data;
    next();
  });
}
export function validateQuery(schema) {
  return asyncHandler((req, res, next) => {
    const data = req.query;
    if (!data) {
      throw new ApiError(
        400,
        "Request body is not provided!",
        "VALIDATION_ERROR",
      );
    }
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors = formatZodError(result.error);
      throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR", errors);
    }
    req.valideQuery = result.data;
    next();
  });
}
