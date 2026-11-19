import express from "express";
import userController from "../../controllers/user.controller.js";
const router = express.Router();
import { userSchema } from "../../schemas/user.schema.js";
import { validateBody } from "../../middlewares/validate.middleware.js";


router.post("/register", validateBody(userSchema), userController.register);
router.post(
    "/login",
    validateBody(userSchema.pick({ email: true, password: true })),
    userController.login,
);
router.post("/refresh", userController.refreshAccessToken);

export default router;
