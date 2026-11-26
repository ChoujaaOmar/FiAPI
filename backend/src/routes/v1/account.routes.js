import express from "express";

import controller from "../../controllers/account.controller.js";
import authenticate from "../../middlewares/auth.middleware.js";
import {validateBody} from "../../middlewares/validate.middleware.js"
import { accountSchema } from "../../schemas/account.schema.js";
const router = express.Router();

router.post("/", validateBody(accountSchema), authenticate, controller.createAccount);
router.get("/:accId", /*zod validator*/ authenticate, controller.getAccount);
router.delete("/:accId", authenticate, controller.deleteAccount)
export default router;
