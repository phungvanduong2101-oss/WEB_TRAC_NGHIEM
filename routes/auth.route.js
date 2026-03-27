// routes/auth.route.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

router.post("/auth/google", authController.googleLogin);

module.exports = router;