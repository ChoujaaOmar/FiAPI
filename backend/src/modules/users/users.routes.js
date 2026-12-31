import express from "express";

import { authenticate } from "../../middlewares/auth.js";
import { validateBody } from "../../middlewares/validate.js";
import {
  emailUpdateSchema,
  userSchema,
  passwordUpdateSchema,
} from "./users.schema.js";
import * as userController from "./users.controller.js";

export const userRouter = express.Router();

userRouter.get("/", authenticate, userController.getUser);
userRouter.delete("/", authenticate, userController.deleteUser);
userRouter.patch(
  "/email",
  validateBody(emailUpdateSchema),
  authenticate,
  userController.updateEmail,
);

userRouter.patch(
  "/",
  validateBody(userSchema.pick({ userName: true })),
  authenticate,
  userController.updateUserName,
);

userRouter.patch(
  "/",
  validateBody(passwordUpdateSchema),
  authenticate,
  userController.updatePassword,
);
