import express from "express";
import v1Routers from "./src/routes/v1/index.routes.js";
import errorHandler from "./src/middlewares/errorHandler.middleware.js";
import requestLogger from "./src/middlewares/requestLogger.middleware.js";
import errorLogger from "./src/middlewares/errorLogger.middleware.js";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import env from "./src/config/env.config.js";
const app = express();
import createLimiter from "./src/middlewares/rateLimiter.middleware.js";

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "29kb" }));
app.use(cookieParser(env.COOKIE_SECRET));
//helmet
app.use(
  helmet({
    hsts: false,
    // contentSecurityPolicy: {
    //   directives: {
    //     defaultSrc: ["'self'"],
    //     scriptSrc: ["'self'"],
    //     imgSrc: ["'self'"],
    //     styleSrc: ["'self'"],
    //   },
    // },
    contentSecurityPolicy: false,
  }),
);
//cors
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

//rate limiting
app.use("/api", createLimiter({ prefix: "api:" }));

app.use(requestLogger);
//routes
app.use("/api/v1", v1Routers);
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "success", message: "ok" });
});

app.use(errorLogger);
app.use(errorHandler);

export default app;
