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
      return new AppError("Referenced resource does not exist", 400, code);
    case "23502": // not null
      return new AppError(`Field ${err.column} is required`, 400, code);
    case "23514": // check
      return new AppError("Invalid value provided", 400, code);
    case "22P02": // invalid uuid
      return new AppError("Invalid ID format", 400, code);
    case "P0001": {
      // invalid uuid
      const field = err.constraint || null;
      const retryAfter = err.detail || null;
      const message = err.message || "DataBase Error!";
      return new AppError(err.message, 429, code, { field, retryAfter });
    }

    default:
      return null; // unknown pg error
  }
}
