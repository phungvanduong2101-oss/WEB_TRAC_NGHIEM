const express = require("express");
const router = express.Router();
const subjectController = require("../../controllers/api/subject.controller"); 
const { isAuthenticated } = require("../../middlewares/auth"); 
const {isAdmin} = require("../../middlewares/author");

router.get("/subjects", subjectController.getSubjects);
router.get("/subjects/:id", subjectController.getSubjectById); 

router.use(isAuthenticated);
router.use(isAdmin); 

router.post("/subjects", subjectController.createSubject); 
router.put("/subjects/:id", subjectController.updateSubject); 
router.delete("/subjects/:id", subjectController.deleteSubject); 

module.exports = router;