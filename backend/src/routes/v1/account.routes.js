import express from "express";

import controller from "../../controllers/account.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", /*zod validator*/ authenticate, controller.createAccount);
router.get("/:acc_id", /*zod validator*/ authenticate, controller.getAccount);

export default router;
