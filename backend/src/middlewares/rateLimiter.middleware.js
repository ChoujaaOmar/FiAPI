import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { rateLimitRedis } from "../lib/redis.js";

export function createLimiter({
  prefix,
  windowMs = 60 * 1000,
  max = 100,
  message = "Too many requests, please try again later.",
}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    passOnStoreError: true,
    store: new RedisStore({
      prefix: `rl:${prefix}:`,
      sendCommand: (...args) => rateLimitRedis.call(...args),
    }),
    handler: (_req, res) => {
      res.status(429).json({ error: message });
    },
  });
}
