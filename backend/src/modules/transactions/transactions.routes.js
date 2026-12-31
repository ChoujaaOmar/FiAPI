import express from "express";

import * as transactionController from "./transactions.controller.js";

import {authenticate} from "../../middlewares/auth.js";

import { validateBody } from "../../middlewares/validate.js";
import {
  transactionSchema,
  transferSchema,
} from "./transactions.schema.js";

export const transactionRouter = express.Router();

transactionRouter.post(
  "/deposit",
  validateBody(transactionSchema),
  authenticate,
  transactionController.deposit,
);
transactionRouter.post(
  "/withdraw",
  validateBody(transactionSchema),
  authenticate,
  transactionController.withdraw,
);
transactionRouter.post(
  "/transfer",
  validateBody(transferSchema),
  authenticate,
  transactionController.transfer,
);
