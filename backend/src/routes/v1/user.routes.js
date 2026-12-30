import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  emailUpdateSchema,
  userSchema,
  passwordUpdateSchema,
} from "../../schemas/user.schema.js";
import * as userController from "../../controllers/user.controller.js";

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
