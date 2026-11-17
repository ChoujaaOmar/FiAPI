import dotenv from "dotenv";

import express from "express";
import v1Routers from "./src/routes/v1/index.routes.js";
import errorHandler from "./src/middlewares/errorHandler.middleware.js";

dotenv.config();

const app = express();




app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/v1", v1Routers);

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "success", message: "ok" });
});
app.use(errorHandler);



export default app;
