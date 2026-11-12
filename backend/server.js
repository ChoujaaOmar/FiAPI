const app = require("./app")



const { connect } = require("./src/config/postgres.config");

await connect();

app.listen(3000, () => {
    console.log(`hi I'm listening`);
});
