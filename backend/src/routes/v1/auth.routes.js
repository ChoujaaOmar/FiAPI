import express from "express";
import userController from "../../controllers/user.controller.js";
const router = express.Router();

router.post("/register", /*zod validator*/ userController.register);
router.post("/login",/*zod validator*/ userController.login);
router.post("/refresh",/*zod validator*/ userController.refreshAccessToken);

export default router;
