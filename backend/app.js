require("dotenv").config();
const express = require("express");

const app = express();
const v1Routers = require("./Routers/v1");
const errorHandler = require("./src/middlewares/errorHandler.middleware")

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/v1", v1Routers);

const { connect } = require("./src/config/postgres.config");

await connect();


app.use(errorHandler);


app.listen(3000, () => {
    console.log(`hi I'm listening`);
});


module.exports = app