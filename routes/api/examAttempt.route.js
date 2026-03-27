const express = require("express");
const router = express.Router();
const controller = require("../../controllers/api/examAttempt.controller"); 
const { isAuthenticated } = require("../../middlewares/auth"); 
const { isAdmin } = require("../../middlewares/author"); 

router.post("/examAttempt", controller.submitExam);

router.get("/examAttempt", controller.getAllAttempts); 
router.get("/examAttempt/:id", controller.getAttemptDetail);
router.get("/myExamAttempt", isAuthenticated, controller.getUserAttempts);

module.exports = router;