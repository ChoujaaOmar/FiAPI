// schemas/headerSchema.js
const { z } = require("zod");

// Standard Bearer token header validation
const authHeaderSchema = z.object({
    headers: z
        .object({
            authorization: z
                .string({ required_error: "Authorization header is required" })
                .startsWith(
                    "Bearer ",
                    "Authorization header must start with Bearer ",
                ),
        })
        .passthrough(), // .passthrough() keeps other standard HTTP headers (like host, content-type)
});

// Idempotency Key validation for financial transactions
const idempotencyHeaderSchema = z.object({
    headers: z
        .object({
            "idempotency-key": z
                .string({
                    required_error: "Idempotency-Key header is required",
                })
                .uuid("Idempotency-Key must be a valid UUID"),
        })
        .passthrough(),
});

module.exports = { authHeaderSchema, idempotencyHeaderSchema };
