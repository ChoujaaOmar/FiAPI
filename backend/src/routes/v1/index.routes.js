import express from "express";
import userRoutes from "./user.routes.js";
import authRoutes from "./auth.routes.js";
import accountRoutes from "./account.routes.js";
import transcationRoutes from "./transaction.routes.js";

const router = express.Router();

router.use("/auth",  authRoutes);
router.use("/user", userRoutes);
router.use("/accounts", accountRoutes);
router.use("/transactions", transcationRoutes);
export default router;
