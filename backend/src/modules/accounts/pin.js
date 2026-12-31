import bcrypt from "bcrypt";
import crypto from "crypto"
import { query } from "../../db/pool.js";
import { AppError } from "../../errors/AppError.js";
import { rateLimitStoreRedis } from "../../redis/clients.js";
import { cacheKeys } from "../../redis/keys.js";


export function generatePin() {
  let result = String(crypto.randomInt(1, 10));

  for (let i = 0; i < 3; i++) {
    const digit = crypto.randomInt(0, 10);
    result += digit;
  }
  return result;
}


const MAX_PIN_ATTEMPTS = 4;
const LOCK_TTL_SECONDS = 15 * 60; 
const RECORD_FAILURE_LUA = `
  local lockKey = KEYS[1]
  local attKey = KEYS[2]
  local maxAttempts = tonumber(ARGV[1])
  local ttl = tonumber(ARGV[2])

  local lockedTtl = redis.call("TTL", lockKey)
  if lockedTtl > 0 then
    return {0, maxAttempts, lockedTtl}
  end

  local attempts = redis.call("INCR", attKey)
  if attempts == 1 then
    redis.call("EXPIRE", attKey, ttl)
  end

  if attempts >= maxAttempts then
    redis.call("SET", lockKey, "1", "EX", ttl)
    redis.call("DEL", attKey)
    return {0, attempts, ttl}
  end

  return {1, attempts, redis.call("TTL", attKey)}
`;

export const verifyPin = async (userId, accId, pin) => {
  if (!pin) {
    throw new AppError(400, "Pin is required!");
  }
  if (!accId) {
    throw new AppError(400, "Account Id is missing!");
  }

  const lockKey = `pin:lock:${userId}:${accId}`;
  const attKey = cacheKeys.attempts(userId, accId);

  const lockTtl = await rateLimitStoreRedis.ttl(lockKey);

  if (lockTtl > 0) {
    throw new AppError(
      423,
      `PIN locked due to too many failed attempts. Try again in ${lockTtl}s.`,
    );
  }

  const results = await query(
    "SELECT pin_hash FROM accounts WHERE user_id = $1 AND acc_id = $2",
    [userId, accId],
  );

  const account = results.rows[0];
  if (!account) {
    throw new AppError(404, "The account not found!");
  }

  // 3. Compare PIN
  const isValid = await bcrypt.compare(pin, account.pin_hash);
  if (!isValid) {
    const [allowed, attempts, ttl] = await rateLimitStoreRedis.eval(
      RECORD_FAILURE_LUA,
      2,
      lockKey,
      attKey,
      MAX_PIN_ATTEMPTS,
      LOCK_TTL_SECONDS,
    );

    if (!allowed) {
      throw new AppError(
        423,
        `Too many failed PIN attempts. Locked for ${ttl}s.`,
      );
    }

    const remaining = MAX_PIN_ATTEMPTS - attempts;
    throw new AppError(401, `Invalid Pin! ${remaining} attempt(s) remaining.`);
  }

  await rateLimitStoreRedis.del(lockKey, attKey);
  return true;
};
