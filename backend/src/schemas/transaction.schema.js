import { z } from "zod";

const transactionSchema = z.object({
    accId: z.trim().uuid("Account ID is invalid!"),
    pin: z
        .string("PIN must be passed as a string!")
        .regex(/^\d{4}$/, "PIN must be 4 digits!"),
    amount: z.coerce.number().min(0, "The amount must be Positive."),
});

const accIdRule = transactionSchema.shape.accId;

const transferSchema = transactionSchema
    .omit({ accId: true })
    .extend({ senderAccountId: accIdRule });

export { transactionSchema };
