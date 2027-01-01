import { handlePostgresError } from "../errors/postgresError.js";
export const errorHandler = (err, req, res, next) => {
  if (err.code && err.code.length === 5) {
    const pgError = handlePostgresError(err);
    if (pgError) err = pgError;
  }
  const statusCode = err.statusCode || 500;

  console.error(`error: ${err.message}\n ${err.stack}  ${err.code}`);
  return res.status(statusCode).json({
    error: {
      success: false,
      message: err.message || "Internal Server Error!",
      code: err.code || "INTERNAL_ERROR",
      details: err.details || [],
    },
  });
};
