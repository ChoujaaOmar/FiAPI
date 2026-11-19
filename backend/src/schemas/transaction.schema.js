import { z } from "zod";

const transactionSchema = z.object({
    acc_id: z.trim().uuid("Account ID is invalid!"),
    pin: z
        .string("PIN must be passed as a string!")
        .regex(/^\d{4}$/, "PIN must be 4 digits!"),
    amount: z.coerce.number().min(0, "The amount must be Positive."),
});

const acc_idRule = transactionSchema.shape.acc_id;

const transferSchema = transactionSchema
    .omit({ acc_id: true })
    .extend({ from_account_id: acc_idRule });

export { transactionSchema };
