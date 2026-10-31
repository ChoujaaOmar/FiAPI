const express = require("express");
const router = express.Router();
const authRouter = require("./v1Routers/auth");
const userRouter = require("./v1Routers/user");
const accountsRouter = require("./v1Routers/accounts")
const transactionsRouter = require("./v1Routers/transactions")
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/accounts", accountsRouter )
router.use("/transactions", transactionsRouter)
module.exports = router;
