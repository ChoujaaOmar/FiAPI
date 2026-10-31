const express = require("express");

const { deposit , withdrawal} = require("../../controllers/transactionController");
const authenticate = require("../../middlewares/authenticate");
const router = express.Router();

router.post("/deposit", authenticate, deposit);
router.post("/withdrawal", authenticate, withdrawal);

module.exports = router;
