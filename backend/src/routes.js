import express from "express";

import { userRouter } from "./modules/users/users.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { accountRouter } from "./modules/accounts/accounts.routes.js";
import { transactionRouter } from "./modules/transactions/transactions.routes.js";
import { createLimiter } from "./redis/rateLimit.js";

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
