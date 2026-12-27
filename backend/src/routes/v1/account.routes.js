import express from "express";

import * as accountController from "../../controllers/account.controller.js";
import {authenticate} from "../../middlewares/auth.middleware.js";
import {validateBody} from "../../middlewares/validate.middleware.js"
import { accountSchema } from "../../schemas/account.schema.js";

export const accountRouter = express.Router();

accountRouter.post("/", validateBody(accountSchema), authenticate, accountController.createAccount);
accountRouter.get("/:accId", authenticate, accountController.getAccount);
accountRouter.delete("/:accId", authenticate, accountController.deleteAccount)

