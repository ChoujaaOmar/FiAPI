import app from "./app.js"


import { connect } from "./src/config/postgres.config.js"

await connect();

app.listen(3000, () => {
    console.log(`hi I'm listening`);
});
