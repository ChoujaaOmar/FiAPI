import z from "zod";

const accountSchema = z.object({
    nickname: z.string().trim(),
    balance: z.coerce.number().min(0).default(0),
    currency: z
        .enum(
            ["MAD", "USD", "EUR"],
            "We only accept: MAD, USD, EUR currencies!",
        )
        .default("MAD"),
});

export { accountSchema };
