import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const baseOptions = {
  maxRetriesPerRequest: 2,
  enableReadyCheck: true,
  commandTimeout: 1000,
  retryStrategy(times) {
    return Math.min(times * 100, 2000);
  },
};

// Dedicated client for rate-limit-redis: let RedisStore manage its own prefix
export const rateLimitStoreRedis = new Redis(redisUrl, {
  ...baseOptions,
});

export const cacheRedis = new Redis(redisUrl, {
  ...baseOptions,
  keyPrefix: "cache:v1:",
});
for (const [name, client] of [
  ["rate-limit", rateLimitStoreRedis],
  ["cache", cacheRedis],
]) {
  client.on("connect", () => console.log(`Redis (${name}) connected`));
  client.on("error", (err) => console.error(`Redis (${name}) error:`, err.message));
}

export async function closeRedis() {
  await Promise.allSettled([rateLimitStoreRedis.quit(), cacheRedis.quit()]);
}
