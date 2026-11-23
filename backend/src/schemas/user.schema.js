import z from "zod";

const userSchema = z.object({
    firstName: z.string().trim().lowercase(),
    lastName: z.string().trim().lowercase(),
    email: z.email("Email invalid!").trim(),
    cin: z
        .string()
        .trim()
        .regex(/^[A-Z]\d{7}$/, { message: "Invalid CIN!" }),
    password: z
        .string()
        .trim()
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z|d@$*!%?&]{8,}/,
            {
                message:
                    "Password must be 8+ chars, with 1 uppercase, 1 lowercase, 1 number and 1 special char.",
            },
        ),
});

export { userSchema };
