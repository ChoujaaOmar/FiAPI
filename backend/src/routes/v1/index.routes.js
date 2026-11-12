const express = require("express");
const router = express.Router();
const userRoutes = require("./user.routes")
const authRoutes = require("./auth.routes")
const accountRoutes = require("./account.routes")
const transcationRoutes = require("./transaction.routes")


router.use("/auth", authRoutes);
router.use("/user",  userRoutes);
router.use("/accounts", accountRoutes);
router.use("/transactions", transcationRoutes);
module.exports = router;
