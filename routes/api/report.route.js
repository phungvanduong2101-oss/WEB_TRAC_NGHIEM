const express = require("express");
const router = express.Router();
const examController = require("../../controllers/api/report.controller");  
const { isAuthenticated } = require("../../middlewares/auth"); 
const { isAdmin } = require("../../middlewares/author"); 
 
router.post("/reports", isAuthenticated, examController.createReport); 

router.get("/reports/:id", isAuthenticated, isAdmin, examController.getReportById); 
router.put("/reports/:id", isAuthenticated, isAdmin, examController.updateReportStatus);
router.delete("/reports/:id", isAuthenticated, isAdmin, examController.deleteReport);
module.exports = router;