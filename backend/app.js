require("dotenv").config();
const express = require("express");

const app = express();
const v1Routers = require("./Routers/v1");
const errorHandler = require("./src/middlewares/errorHandler.middleware")

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/v1", v1Routers);

app.use(errorHandler);


module.exports = app