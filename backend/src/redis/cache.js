import { randomUUID } from "crypto";
import { cacheRedis } from "./clients.js";

const RELEASE_LOCK_LUA = `
  if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
  else
    return 0
  end
`;

function withJitter(ttlSeconds, ratio = 0.1) {
  const jitter = Math.floor(ttlSeconds * ratio * Math.random());
  return ttlSeconds + jitter;
}

export async function getCache(key) {
  try {
    const raw = await cacheRedis.get(key);
    if (raw === null) return { hit: false, value: null };
    return { hit: true, value: JSON.parse(raw) };
  } catch (err) {
    console.error("[cache] GET failed:", key, err.message);
    return { hit: false, value: null };
  }
}

export async function setCache(key, value, ttlSeconds) {
  try {
    const ttl = Math.max(1, withJitter(ttlSeconds));
    await cacheRedis.set(key, JSON.stringify(value), "EX", ttl);
  } catch (err) {
    console.error("[cache] SET failed:", key, err.message);
  }
}

export async function delCache(...keys) {
  if (keys.length === 0) return;
  try {
    await cacheRedis.del(...keys);
  } catch (err) {
    console.error("[cache] DEL failed:", err.message);
  }
}

export async function getOrSetCache(key, fetcher, options) {
  const {
    ttlSeconds,
    negativeTtlSeconds = 30,
    lockSeconds = 10,
    cacheNull = false,
  } = options;

  const cached = await getCache(key);
  if (cached.hit) return cached.value;

  const lockKey = `lock:${key}`;
  const lockToken = randomUUID();
  let acquired = false;

  try {
    const res = await cacheRedis.set(
      lockKey,
      lockToken,
      "EX",
      lockSeconds,
      "NX",
    );
    acquired = res === "OK";
  } catch {}

  if (!acquired) {
    await new Promise((r) => setTimeout(r, 50 + Math.random() * 50));
    const retry = await getCache(key);
    if (retry.hit) return retry.value;
  }

  try {
    const fresh = await fetcher();

    if (fresh === null || fresh === undefined) {
      if (cacheNull) {
        await setCache(key, null, negativeTtlSeconds);
      }
      return fresh;
    }

    await setCache(key, fresh, ttlSeconds);
    return fresh;
  } finally {
    if (acquired) {
      await cacheRedis
        .eval(RELEASE_LOCK_LUA, 1, lockKey, lockToken)
        .catch(() => {});
    }
  }
}
