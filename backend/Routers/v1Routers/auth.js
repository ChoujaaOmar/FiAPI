const express = require("express");
const idempotencyMiddleware = require("../../middlewares/idempotency");
const authController = require("../../controllers/authController");
const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
module.exports = router;
