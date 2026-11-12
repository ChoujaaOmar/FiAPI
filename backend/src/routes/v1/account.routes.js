const express = require("express");

const controller = require("../../controllers/account.controller");
const authenticate = require("../../middlewares/auth.middleware");

const router = express.Router();

router.post("/", authenticate, controller.createAccount);
router.get("/:acc_id", authenticate, controller.getAccount);

module.exports = router;
