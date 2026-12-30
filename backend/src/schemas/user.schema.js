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

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: userSchema.shape.password,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
