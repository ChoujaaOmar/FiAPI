const express = require("express");
const router = express.Router();
const authRouter = require("./v1Routers/auth");
const userRouter = require("./v1Routers/user");
const accountsRouter = require("./v1Routers/accounts")
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/accounts", accountsRouter )

module.exports = router;
