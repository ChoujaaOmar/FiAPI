import app from "./app.js";
import { connect, createDatabase } from "./db/postgres.js";
import { closePool } from "./db/pool.js";
import { closeRedis } from "./redis/client.js";

await createDatabase();
await connect();

export const server = app.listen(3000, () => {
  console.log(`I'm listening`);
});

async function shutdown() {
  console.log("shutting down...");
  server.close(async () => {
    await closePool();
    await closeRedis();
    console.log("DONE");
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
