const express = require("express");
const authenticate = require("../../middlewares/authenticate");
const userController = require("../../controllers/userController");
const router = express.Router();

router.get("/", authenticate, userController.getUser);
router.delete("/", authenticate, userController.deleteUser);
router.post("/activate", authenticate, userController.activateUser);

module.exports = router;
