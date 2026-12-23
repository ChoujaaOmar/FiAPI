// middleware/errorHandler.js
import AppError from "./ApiError.js";

function handlePostgresError(err) {
  switch (err.code) {
    case "23505": {
      // unique
      // err.constraint = 'users_email_key' or 'uq_users_email'
      // err.detail = 'Key (email)=(a@mail.com) already exists.'
      console.log("from hanlder postgres: ", err.constraint);
      if (err.constraint?.includes("email")) {
        return new AppError(409, "Email already exists");
      }
      if (err.constraint?.includes("cin")) {
        return new AppError(409, "cin already exists");
      }
      if (err.constraint?.includes("nickname")) {
        return new AppError(409, "nickname already exists");
      }
      return new AppError(409, "Resource already exists");
    }
    case "23503": // foreign key
      return new AppError("Referenced resource does not exist", 400);
    case "23502": // not null
      return new AppError(`Field ${err.column} is required`, 400);
    case "23514": // check
      return new AppError("Invalid value provided", 400);
    case "22P02": // invalid uuid/int format
      return new AppError("Invalid ID format", 400);
    default:
      return null; // not a known pg error
  }
}

export default handlePostgresError;
