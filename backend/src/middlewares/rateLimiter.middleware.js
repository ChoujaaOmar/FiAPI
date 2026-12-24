import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "./redis.js";

 const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per window per IP
  standardHeaders: "draft-7",
  legacyHeaders: false,
  passOnStoreError: true, // fail open if Redis has a brief hiccup
  store: new RedisStore({
    prefix: "rl:api:",
    sendCommand: (...args) => redis.call(...args),
  }),
});

export default apiLimiter
