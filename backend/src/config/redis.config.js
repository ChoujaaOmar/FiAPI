// lib/redis.ts
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const baseOptions = {
  maxRetriesPerRequest: 2,
  enableReadyCheck: true,
  commandTimeout: 1000, // fail fast instead of hanging requests
  retryStrategy(times) {
    // Exponential backoff capped at 2s
    return Math.min(times * 100, 2000);
  },
};

// Rate limiter client (keep separate from cache keyPrefix)
export const rateLimitRedis = new Redis(redisUrl, {
  ...baseOptions,
  keyPrefix: "rl:v1:",
});

// Cache client
export const cacheRedis = new Redis(redisUrl, {
  ...baseOptions,
  keyPrefix: "cache:v1:",
});

for (const [name, client] of [
  ["rate-limit", rateLimitRedis],
  ["cache", cacheRedis],
]) {
  client.on("connect", () => console.log(`Redis (${name}) connected`));
  client.on("error", (err) => console.error(`Redis (${name}) error:`, err.message));
}

// Graceful shutdown
export async function closeRedis() {
  await Promise.allSettled([rateLimitRedis.quit(), cacheRedis.quit()]);
}
