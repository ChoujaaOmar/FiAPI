import express from "express";
import authenticate from "../../middlewares/auth.middleware.js";
import userController from "../../controllers/user.controller.js";
const router = express.Router();

router.get("/", authenticate, userController.getUser);
router.delete(
    "/",
    authenticate,
    userController.deleteUser,
);

export default router;
