import z from "zod";

export const accountSchema = z.object({
    nickname: z.string().trim(),
    balance: z.coerce.number().min(0, "The balance must be greater than 0.").default(0),
    currency: z
        .enum(
            ["MAD", "USD", "EUR"],
            "We only accept: MAD, USD, EUR currencies!",
        )
        .default("MAD"),
});

