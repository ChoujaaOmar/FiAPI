import ApiError from "../utils/ApiError.js";

import formatZodError from "../utils/formatZodError.js";
import asyncHandler from "./asyncHandler.middleware.js";

export  function validateBody(schema){
    return asyncHandler((req, res, next)=>{
        const result = schema.safeParse(req.body)
        if(!result.success){
            const errors = formatZodError(result.error)
        throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR",errors) 
        }
        req.body = result.data
        next()
    })
}
export  function validateParams(schema){
    return asyncHandler((req, res, next)=>{
        const result = schema.safeParse(req.params)
         if (!result.success) {
             const errors = formatZodError(result.error);
             throw new ApiError(
                 400,
                 "Validation failed!",
                 "VALIDATION_ERROR",
                 errors,
             );
         }
        req.params = result.data
        next()
    })
}
export  function validateQuery(schema){
    return asyncHandler((req, res, next)=>{
        const result = schema.safeParse(req.query)
        if (!result.success) {
            const errors = formatZodError(result.error);
            throw new ApiError(
                400,
                "Validation failed!",
                "VALIDATION_ERROR",
                errors,
            );
        }
        req.valideQuery = result.data
        next()
    })
}
