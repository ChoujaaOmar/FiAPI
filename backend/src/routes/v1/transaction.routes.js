const express = require("express");

const { deposit , withdrawal, transfer} = require("../../controllers/transactionController");
const authenticate = require("../../middlewares/authenticate");
const router = express.Router();

router.post("/deposit", authenticate, deposit);
router.post("/withdrawal", authenticate, withdrawal);
router.post("/transfer", authenticate, transfer )

module.exports = router;
