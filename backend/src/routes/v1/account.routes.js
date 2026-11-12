import express from "express";

import controller from "../../controllers/account.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", authenticate, controller.createAccount);
router.get("/:acc_id", authenticate, controller.getAccount);

export default router;
