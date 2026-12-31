import z from "zod";

export const envSchema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().int().max(65535).min(1000).default(3000),
  DB_PORT: z.coerce.number().int().max(65535).min(1000).default(5432),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_HOST: z.string().default("localhost"),
  DB_NAME: z.string(),
  DB_POOL_MAX: z.coerce.number().default(10),
  DB_POOL_MIN: z.coerce.number().default(0),
  DB_SSL_REJECT_UNAUTHORIZED: z.string().default("false"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, "JWT_REFRESH_SECRET must be at least 16 chars."),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16, "JWT_ACCESS_SECRET must be at least 16 chars."),
  BANK_CODE: z.coerce.string().length(3),
  BRANCH_CODE: z.coerce.string().length(3),
  RIB_CHECK_KEY: z.coerce.string().length(2),
  DEFAULT_CURRENCY: z.coerce.string().length(3).default("MAD"),
  COOKIE_SECRET: z.string().min(16, "COOKIE_SECRET must be at least 16 chars."),
  SALT_ROUNDS: z.coerce.number().default(10),
});
