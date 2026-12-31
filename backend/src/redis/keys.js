export const cacheKeys = {
  user: (userId) => `user:${userId}`,
  userAccount: (userId, accId) => `user:${userId}:account:${accId}`,
  attempts: (userId, accId) => `pin:attempts:${userId}:${accId}`,
};
