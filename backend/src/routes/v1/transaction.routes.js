import express from "express"

import controller from "../../controllers/transaction.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/deposit", /*zod validator*/ authenticate, controller.deposit);
router.post("/withdraw",/*zod validator*/ authenticate, controller.withdraw);
router.post("/transfer",/*zod validator*/ authenticate, controller.transfer);

export default router;
