import express from "express"

import controller from "../../controllers/transaction.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/deposit", authenticate, controller.deposit);
router.post("/withdraw", authenticate, controller.withdraw);
router.post("/transfer", authenticate, controller.transfer);

export default router;
