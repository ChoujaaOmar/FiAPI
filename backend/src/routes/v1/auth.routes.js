import express from "express";
import * as userController from "../../controllers/user.controller.js";
import { userSchema } from "../../schemas/user.schema.js";
import { validateBody } from "../../middlewares/validate.middleware.js";

export const authRouter = express.Router();

authRouter.post("/register", validateBody(userSchema), userController.register);
authRouter.post(
  "/login",
  validateBody(userSchema.pick({ email: true, password: true })),
  userController.login,
);
authRouter.post("/refresh", userController.refreshAccessToken);
