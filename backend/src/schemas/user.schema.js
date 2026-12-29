import z from "zod";

export const userSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(6, "too short")
    .max(30, "too long")
    .regex(/^[A-Za-z]+$/, "must be one word and letters only")
    .lowercase(),
  email: z.email("Email invalid!").trim().toLowerCase(),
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

export const emailUpdateSchema = userSchema
  .pick({ email: true, password: true })
  .extend({ userId: z.uuid("user ID is invalid!") });
