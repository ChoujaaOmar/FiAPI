import { z } from "zod";

export const transactionSchema = z.object({
  accId: z.uuid("Account ID is invalid!"),
  pin: z.coerce
    .string("PIN must be passed as a string!")
    .regex(/^\d{4}$/, "PIN must be 4 digits!"),
  amount: z.coerce
    .number()
    .gt(0, "The amount must be Positive.")
    .multipleOf(100, "The amount must be a multiple of 100."),
});

export const transferSchema = transactionSchema.omit({ accId: true }).extend({
  senderAccountId: z.uuid("Account ID is invalid!"),
  receiverRib: z.string().length(24, "invalid Rib, not 24digts"),
});
