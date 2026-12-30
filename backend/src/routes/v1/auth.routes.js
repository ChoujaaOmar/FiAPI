import express from "express";
import * as authController from "../../controllers/auth.controller.js";
import { userSchema } from "../../schemas/user.schema.js";
import { validateBody } from "../../middlewares/validate.middleware.js";

export const authRouter = express.Router();

authRouter.post("/register", validateBody(userSchema), authController.register);
authRouter.post(
  "/login",
  validateBody(userSchema.pick({ email: true, password: true })),
  authController.login,
);

import crypto from "crypto";
import { query } from "../../config/pool.js";

authRouter.post("/logout", authController.logout);
authRouter.post("/refresh", authController.refreshAccessToken);
