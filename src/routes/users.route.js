const express = require("express");
const router = express.Router();
const UserController = require("../controllers/users.controller");
const { asyncHandler, authUser } = require("../auth/checkAuth");

// router.get("/", getUser);
router.post("/register", asyncHandler(UserController.createNewUser));
router.post("/login", asyncHandler(UserController.login));
router.post("/refresh-token", asyncHandler(UserController.refreshToken));
router.post("/login-google", asyncHandler(UserController.loginGoogle));
router.get("/auth", authUser, asyncHandler(UserController.authUser));
module.exports = router;
