import express from "express"

import controller from "../../controllers/transaction.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { transactionSchema } from "../../schemas/transaction.schema.js";
const router = express.Router();

router.post("/deposit", validateBody(transactionSchema), authenticate, controller.deposit);
router.post("/withdraw",validateBody(transactionSchema),authenticate, controller.withdraw);
router.post("/transfer",/*zod validator*/ authenticate, controller.transfer);

export default router;
