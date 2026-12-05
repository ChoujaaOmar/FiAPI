import express from "express";
import v1Routers from "./src/routes/v1/index.routes.js";
import errorHandler from "./src/middlewares/errorHandler.middleware.js";
import requestLogger from "./src/middlewares/requestLogger.middleware.js";
import errorLogger from "./src/middlewares/errorLogger.middleware.js";
import cors from "cors";
const app = express();

//helmet
//cors
app.use(
    cors({
        origin: true,
        credentials: true,
    }),
);
//rate limiting
//body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(requestLogger);
//routes
app.use("/api/v1", v1Routers);
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "success", message: "ok" });
});

app.use(errorLogger);
app.use(errorHandler);

export default app;
