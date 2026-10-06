const { z } = require("zod");

// Shared / Primitive Schemas
const uuidSchema = z.string().uuid("Invalid UUID format");
const pinSchema = z.string().regex(/^\d{4}$/, "PIN must be exactly 4 digits");
const positiveAmountSchema = z.coerce
    .number()
    .positive("Amount must be greater than 0")
    .max(1000000, "Transaction exceeds maximum single limit");

// --- AUTH SCHEMAS ---
const registerSchema = z.object({
    body: z.object({
        full_name: z.string().min(2, "Full name is required"),
        email: z.string().email("Invalid email address"),
        cin: z.string().min(3, "CIN is required"),
        password: z.string().min(8, "Password must be at least 8 characters"),
    }),
});

const loginSchema = z.object({
    body: z.object({
        email: z.string().email("Invalid email address"),
        password: z.string().min(1, "Password is required"),
    }),
});

// --- ACCOUNT SCHEMAS ---
const createAccountSchema = z.object({
    body: z.object({
        pin: pinSchema,
    }),
});

const accountIdParamSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

const updateAccountStatusSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
    body: z.object({
        status: z.enum(["ACTIVE", "INACTIVE", "FROZEN"], {
            errorMap: () => ({
                message: "Status must be ACTIVE, INACTIVE, or FROZEN",
            }),
        }),
    }),
});

// --- TRANSACTION SCHEMAS ---
const depositSchema = z.object({
    body: z.object({
        account_id: uuidSchema,
        amount: positiveAmountSchema,
    }),
});

const withdrawSchema = z.object({
    body: z.object({
        account_id: uuidSchema,
        amount: positiveAmountSchema,
        pin: pinSchema,
    }),
});

const transferSchema = z.object({
    body: z.object({
        from_account_id: uuidSchema,
        to_account_number: z
            .string()
            .min(1, "Target account number is required"),
        amount: positiveAmountSchema,
        pin: pinSchema,
    }),
});

module.exports = {
    registerSchema,
    loginSchema,
    createAccountSchema,
    accountIdParamSchema,
    updateAccountStatusSchema,
    depositSchema,
    withdrawSchema,
    transferSchema,
};
