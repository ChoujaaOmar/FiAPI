const express = require("express");
const router = express.Router();
const authRouter = require("./v1/auth");
const userRouter = require("./v1/user");
const accountsRouter = require("./v1/accounts")
const transactionsRouter = require("./v1/transactions")
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/accounts", accountsRouter )
router.use("/transactions", transactionsRouter)
module.exports = router;
