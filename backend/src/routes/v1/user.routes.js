import express from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";

import * as userController from "../../controllers/user.controller.js";

export const userRouter = express.Router();

userRouter.get("/", authenticate, userController.getUser);
userRouter.delete("/", authenticate, userController.deleteUser);
userRouter.patch("/email", authenticate, userController.updateEmail);
