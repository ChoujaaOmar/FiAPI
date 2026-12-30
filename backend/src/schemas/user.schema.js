import z from "zod";

export const userSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(6, "too short")
    .max(30, "too long")
    .regex(/^[A-Za-z ]+$/, "must be letters only")
    .lowercase(),
  email: z.email("Email invalid!").trim().toLowerCase(),
  cin: z
    .string()
    .trim()
    .regex(/^[A-Z]\d{7}$/, { message: "Invalid CIN!" }),
  password: z
    .string()
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{12,64}$/,
      "Password needs 12+ characters with upper, lower, number and symbol, no spaces.",
    ),
});

export const emailUpdateSchema = userSchema.pick({
  email: true,
  password: true,
});
