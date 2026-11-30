import { z } from "zod";

const transactionSchema = z.object({
    accId: z.uuid("Account ID is invalid!"),
    pin: z
        .coerce.string("PIN must be passed as a string!")
        .regex(/^\d{4}$/, "PIN must be 4 digits!"),
    amount: z.coerce.number().min(0, "The amount must be Positive."),
});


const transferSchema = transactionSchema
    .omit({ accId: true })
    .extend({
        senderAccountId: z.uuid("Account ID is invalid!"),
        receiverRib: z.string().length(24, "invalid Rib, not 24digts"),
    });
   

export { transactionSchema, transferSchema };
