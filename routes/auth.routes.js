const express = require("express");
const router = express.Router();
const AuthController= require("../controller/auth.controller");

const authMiddleware = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/isAdmin");
const authLimiter = require("../middleware/authLimiter");

router.post("/register", authLimiter, AuthController.Register);
router.post("/login", authLimiter, AuthController.Login);
router.post("/logout", AuthController.Logout);
router.get("/me", authMiddleware, isAdmin, AuthController.GetMe);

module.exports = router;
