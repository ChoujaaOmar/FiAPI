import z from "zod";

export const accountSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(3, "The nickname needs to be more than 3 characters")
    .max(20, "The nikename is too big, max is 20.")
    .regex(/^[a-zA-Z ]*$/, "nickemane should contain only letters"),
  balance: z.coerce
    .number()
    .min(0, "The balance must be greater than 0.").multipleOf(100, "The balance must be a multiple of 100.")
    .default(0),
  currency: z
    .enum(["MAD", "USD", "EUR"], "We only accept: MAD, USD, EUR currencies!")
    .default("MAD"),
});
