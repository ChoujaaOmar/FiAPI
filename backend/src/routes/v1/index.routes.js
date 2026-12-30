import express from "express";

import { userRouter } from "./user.routes.js";
import { authRouter } from "./auth.routes.js";
import { accountRouter } from "./account.routes.js";
import { transactionRouter } from "./transaction.routes.js";
import { createLimiter } from "../../middlewares/rateLimiter.middleware.js";

export const routerV1 = express.Router();

const authLimiter = createLimiter({
  prefix: "auth",
  windowMs:  60 * 1000, //15 * 60 * 1000
  max: 100, // 10
  passOnStoreError: false,
});

routerV1.use("/auth", authLimiter, authRouter);
routerV1.use("/user", userRouter);
routerV1.use("/accounts", accountRouter);
routerV1.use("/transactions", transactionRouter);
