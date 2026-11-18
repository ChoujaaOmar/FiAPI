import express  from "express"
import authenticate from "../../middlewares/auth.middleware.js";
import userController from "../../controllers/user.controller.js";
const router = express.Router();


router.get("/",/*zod validator*/ authenticate, userController.getUser);
router.delete("/", /*zod validator*/ authenticate, userController.deleteUser);


export default router;
