const errorHandler = (err, req, res, next) =>{
    
    const statusCode = err.statusCode || 500;
    console.log(`error: `, err.message);
   return res.status(statusCode).json({
    error: {
        success: false,
        message: err.message || "Internal Server Error!",
        code: err.code || "INTERNAL_ERROR",
        details: err.details || undefined,
    }

    })
}

module.exports = errorHandler