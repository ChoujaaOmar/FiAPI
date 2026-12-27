import express from "express";

import { userRouter } from "./user.routes.js";
import { authRouter } from "./auth.routes.js";
import { accountRouter } from "./account.routes.js";
import { transactionRouter } from "./transaction.routes.js";

export const routerV1 = express.Router();

routerV1.use("/auth", authRouter);
routerV1.use("/user", userRouter);
routerV1.use("/accounts", accountRouter);
routerV1.use("/transactions", transactionRouter);
