import app from "./app.js";
import { pool } from "./src/config/postgres.config.js";
import createDatabase from "./src/config/createDatabase.js";
import { connect } from "./src/config/postgres.config.js";

await createDatabase();
await connect();

const server = app.listen(3000, () => {
  console.log(`I'm listening`);
});

process.on("SIGINT", async () => {
  console.log("shutting down...");
  server.close(async () => {
    await pool.end();
    console.log("DONE");
    process.exit(0);
  });
});
