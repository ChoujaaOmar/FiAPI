import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { rateLimitRedis } from "../config/redis.config.js";

export default function createLimiter({
  prefix,
  windowMs = 60 * 1000,
  max = 100,
  message = "Too many requests, please try again later.",
}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-7", // RateLimit-* headers
    legacyHeaders: false,
    passOnStoreError: true, // fail open if Redis has a brief hiccup (or set false to fail closed)
    store: new RedisStore({
      prefix: `rl:${prefix}:`,
      sendCommand: (...args) => rateLimitRedis.call(...args),
    }),
    handler: (_req, res) => {
      res.status(429).json({ error: message });
    },
  });
}
