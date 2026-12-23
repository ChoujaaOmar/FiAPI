import handlePostgresError from "../utils/handlePostgresError.js";
const errorHandler = (err, req, res, next) => {

  if (err.code && err.code.length === 5) {
    const pgError = handlePostgresError(err);
    if (pgError) err = pgError;
  }
  console.log(err, err)
  const statusCode = err.statusCode || 500;

  console.error(`error: ${err.message}\n ${err.stack}`);
  return res.status(statusCode).json({
    error: {
      success: false,
      message: err.message || "Internal Server Error!",
      code: err.code || "INTERNAL_ERROR",
      details: err.details || [],
    },
  });
};

export default errorHandler;
