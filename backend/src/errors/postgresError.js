import { AppError } from "./AppError.js";

function extractCheckField(err) {
  if (err?.column) return err.column;

  const constraint = (err?.constraint || "").toLowerCase();
  const detail = (err?.detail || "").toLowerCase();
  const message = (err?.message || "").toLowerCase();
  if (
    constraint.includes("balance") ||
    detail.includes("balance") ||
    message.includes("balance")
  ) {
    return "balance";
  }
  if (
    constraint.includes("status") ||
    detail.includes("status") ||
    message.includes("status")
  ) {
    return "status";
  }
  if (
    constraint.includes("token_hash") ||
    detail.includes("token_hash") ||
    message.includes("token_hash")
  ) {
    return "token_hash";
  }
  if (
    constraint.includes("amount") ||
    detail.includes("amount") ||
    message.includes("amount")
  ) {
    return "amount";
  }

  return null;
}

function getCheckReason(err, field) {
  if (field === "balance") {
    return "Balance must satisfy account check constraints (non-negative and valid increment).";
  }

  if (field === "status") {
    return "Account status must be one of ACTIVE, CLOSED, BLOCKED, or FROZEN.";
  }

  if (field === "amount") {
    return "Transaction amount must be greater than 0.";
  }

  if (field === "token_hash") {
    return "Token hash cannot be empty.";
  }

  return err?.detail || "Value failed a database check constraint.";
}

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
    case "23514": {
      // check
      const field = extractCheckField(err);
      // const reason = getCheckReason(err, field);

      return new AppError(400, `Invalid input provided to ${field}`, code);
    }
    case "22P02": // invalid uuid
      return new AppError(400, "Invalid ID format", code);
    case "P0001": {
      // change attribute multi-times
      const field = err.constraint || null;
      const retryAfter = err.detail || null;
      const message = err.message || "DataBase Error!";

      return new AppError(429,`Username can only be updated once every 15 days ` , code);
    }

    default:
      return null; // unknown pg error
  }
}
