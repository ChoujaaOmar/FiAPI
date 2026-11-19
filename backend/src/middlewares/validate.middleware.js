import ApiError from "../utils/ApiError.js";

export  function validateBody(schema){
    return (req, res, next)=>{
        const result = schema.safeParse(req.body)
        if(!result.success){
            const err = result.error.issues.map(issue=>({
                field: issue.path[0],
                message: issue.message,
            }))
        throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR",err) 
        }
        req.body = result.data
        next()
    }
}
export  function validateParams(schema){
    return (req, res, next)=>{
        const result = schema.safeParse(req.params)
        if(!result.success){
            const err = result.error.issues.map((issue) => ({
                field: issue.path[0],
                message: issue.message,
            }));
        throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR",err) 
        }
        req.params = result.data
        next()
    }
}
export  function validateQuery(schema){
    return (req, res, next)=>{
        const result = schema.safeParse(req.query)
        if(!result.success){
            const err = result.error.issues.map((issue) => ({
                field: issue.path[0],
                message: issue.message,
            }));
        throw new ApiError(400, "Validation failed!", "VALIDATION_ERROR",err) 
        }
        req.valideQuery = result.data
        next()
    }
}
