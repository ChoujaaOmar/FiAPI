const express = require("express");

const controller = require("../../controllers/transaction.controller");
const authenticate = require("../../middlewares/auth.middleware");
const router = express.Router();

router.post("/deposit", authenticate, controller.deposit);
router.post("/withdraw", authenticate, controller.withdraw);
router.post("/transfer", authenticate, controller.transfer);

module.exports = router;
