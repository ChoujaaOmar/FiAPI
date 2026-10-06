require("dotenv").config();
const express = require("express");

const app = express();
const v1Routers = require("./Routers/v1");
const errorHandler = require("./middlewares/errorHandler");
const {connectDBs} = require("./config/dbConnections");

connectDBs(); // Connect to both MongoDB and PostgreSQL

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/v1", v1Routers);

app.use(errorHandler);

app.listen(3000, () => {
    console.log(`hi I'm listening`);
});
