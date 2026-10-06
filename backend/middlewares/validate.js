const { z } = require("zod");

const validate = (schema) => async (req, res, next) => {
    try {
        const parsed = await schema.parseAsync({
            body: req.body,
            query: req.query,
            params: req.params,
        });

        // Replace request parts with sanitized/coerced data
        if (parsed.body !== undefined) req.body = parsed.body;
        if (parsed.params !== undefined) req.params = parsed.params;
        if (parsed.query !== undefined) {
            Object.keys(req.query).forEach((key) => delete req.query[key]);
            Object.assign(req.query, parsed.query);
        }

        return next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            // Matches your design's standardized error response envelope
            return res.status(400).json({
                success: false,
                error: {
                    code: "INVALID_INPUT",
                    message: "Validation failed for incoming request data.",
                    status: 400,
                    details: error.issues.map((issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })),
                },
            });
        }
        return next(error);
    }
};

module.exports = validate ;
