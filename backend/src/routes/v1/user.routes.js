const express = require("express");
const authenticate = require("../../middlewares/auth.middleware");
const userController = require("../../controllers/user.controller")
const router = express.Router();

router.get("/", authenticate, userController.getUser);
router.delete("/", authenticate, userController.deleteUser);



module.exports = router;
