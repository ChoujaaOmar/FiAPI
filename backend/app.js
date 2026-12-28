import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { routerV1 } from "./src/routes/v1/index.routes.js";
import { errorHandler } from "./src/middlewares/errorHandler.middleware.js";
import { requestLogger } from "./src/middlewares/requestLogger.middleware.js";
import { errorLogger } from "./src/middlewares/errorLogger.middleware.js";
import { createLimiter } from "./src/middlewares/rateLimiter.middleware.js";
import { env } from "./src/config/env.config.js";

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "29kb" }));
app.use(cookieParser(env.COOKIE_SECRET));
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
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
const apiLimiter = createLimiter({
  prefix: "api",
  windowMs: 60 * 1000,
  max: 100,
  passOnStoreError: true,
});
app.use("/api", apiLimiter);

app.use(requestLogger);
app.use("/api/v1", routerV1);
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "success", message: "ok" });
});

app.use(errorLogger);
app.use(errorHandler);

export default app;
