const express = require("express");
const router = express.Router();
const examController = require("../../controllers/api/exam.controller"); 
const upload = require("../../middlewares/upload");  
const { isAuthenticated } = require("../../middlewares/auth"); 
const { isAdmin } = require("../../middlewares/author"); 

// GET public: danh sách & chi tiết
router.get("/exams", examController.getExams);
router.get("/exams/:id", isAuthenticated, isAdmin, examController.getExamDetail);

// POST/PUT/DELETE: chỉ admin
router.post("/exams", isAuthenticated, isAdmin, upload.single("pdf"), examController.createExam);
router.put("/exams/:id", isAuthenticated, isAdmin, upload.single("pdf"), examController.updateExam);
router.delete("/exams/:id", isAuthenticated, isAdmin, examController.deleteExam);

module.exports = router;