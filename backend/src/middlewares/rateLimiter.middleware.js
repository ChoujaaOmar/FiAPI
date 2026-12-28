import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { rateLimitStoreRedis } from "../lib/redis.js";

export function createLimiter({
  prefix,
  windowMs = 60 * 1000,
  max = 100,
  message = "Too many requests, please try again later.",
  passOnStoreError = true,
}) {
  if (!prefix) {
    throw new Error("createLimiter requires a non-empty prefix");
  }

  return rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    passOnStoreError,
    store: new RedisStore({
      prefix: `rl:${prefix}:`,
      sendCommand: (...args) => rateLimitStoreRedis.call(...args),
    }),
    handler: (_req, res) => {
      res.status(429).json({ error: message });
    },
  });
}
