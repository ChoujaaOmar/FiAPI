import { AppError } from "./AppError.js";
export function handlePostgresError(err) {
  const code = err.code;
  switch (code) {
    case "23505": {
      // unique
      const fields = ["email", "cin", "nickname"];
      const field =
        fields.find((f) => err.constraint?.includes(f)) || "Resource";
      return new AppError(409, `${field} already exists`);
    }
    case "23503": // foreign key
      return new AppError(400, "Referenced resource does not exist", code);
    case "23502": // not null
      return new AppError(400, `Field ${err.column} is required`, code);
    case "23514": // check
      return new AppError(400, "Invalid value provided", code);
    case "22P02": // invalid uuid
      return new AppError(400, "Invalid ID format", code);
    case "P0001": {
      // change attribute multi-times
      const field = err.constraint || null;
      const retryAfter = err.detail || null;
      const message = err.message || "DataBase Error!";
      return new AppError(429, message, code, { field, retryAfter });
    }

    default:
      return null; // unknown pg error
  }
}
