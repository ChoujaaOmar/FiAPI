import express from "express";
import authenticate from "../../middlewares/auth.middleware.js";
import userController from "../../controllers/user.controller.js";
const router = express.Router();
import { validateBody } from "../../middlewares/validate.middleware.js";
import { userSchema } from "../../schemas/user.schema.js";

router.get("/", authenticate, userController.getUser);
router.delete(
    "/",
    validateBody(userSchema.pick({ password: true })),
    authenticate,
    userController.deleteUser,
);

export default router;
