import express from "express";

import * as accountController from "./accounts.controller.js";
import {authenticate} from "../../middlewares/auth.js";
import {validateBody} from "../../middlewares/validate.js"
import { accountSchema } from "./accounts.schema.js";

export const accountRouter = express.Router();

accountRouter.post("/", validateBody(accountSchema), authenticate, accountController.createAccount);
accountRouter.get("/:accId", authenticate, accountController.getAccount);
accountRouter.delete("/:accId", authenticate, accountController.deleteAccount)

