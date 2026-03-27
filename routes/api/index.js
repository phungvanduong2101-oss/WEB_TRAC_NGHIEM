const express = require('express');
const router = express.Router();
const examRoutes = require('./exam.route');
const examAttemptRoutes = require('./examAttempt.route');  
const reportRoutes = require('./report.route');
const userRoutes = require('./user.route');  
const subjectRoutes = require('./subject.route');

router.use('/', reportRoutes);
router.use('/', examRoutes);
router.use('/', examAttemptRoutes);  
router.use('/', userRoutes); 
router.use('/',subjectRoutes); 

module.exports = router;
