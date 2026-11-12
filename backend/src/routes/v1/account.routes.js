const express = require("express");
const accountsController = require("../../controllers/accounts.controller")
const authenticate = require("../../middlewares/authenticate");

const router = express.Router();


router.post("/", authenticate, accountsController.createAccount);
router.get("/:acc_id", authenticate, accountsController.getAccount);
router.patch("/:acc_id", authenticate, accountsController.setStatus)

module.exports = router;
