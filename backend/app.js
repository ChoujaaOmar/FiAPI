import express from "express";
import v1Routers from "./src/routes/v1/index.routes.js";
import errorHandler from "./src/middlewares/errorHandler.middleware.js";
import morgan from "morgan";
const app = express();

//helmet
//cors
//rate limiting
//body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
//morgan
app.use(morgan("dev"));

//routes
app.use("/api/v1", v1Routers);
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "success", message: "ok" });
});
app.use(errorHandler);

export default app;
