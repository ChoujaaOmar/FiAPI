const express = require("express");
const authRouter = require("./v1Routers/auth");
const router = express.Router();
const userRouter = require("./v1Routers/user");

router.use("/auth", authRouter);
router.use("/user", userRouter);

module.exports = router;
