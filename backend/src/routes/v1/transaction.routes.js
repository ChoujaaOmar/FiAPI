import express from "express";

import * as transactionController from "../../controllers/transaction.controller.js";

import {authenticate} from "../../middlewares/auth.middleware.js";

import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  transactionSchema,
  transferSchema,
} from "../../schemas/transaction.schema.js";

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
