const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/admin/adminController');
const { isAdmin } = require('../../middlewares/author'); 
const { isAuthenticated } = require('../../middlewares/auth'); 

router.use(isAuthenticated);
router.use(isAdmin);

router.get('/dashboard', adminController.dashboard);
router.get('/user', adminController.user);
router.get('/monhoc', adminController.monhoc);
router.get('/exams', adminController.exams);
router.get('/submissions', adminController.submissions);
router.get('/reports', adminController.reports);

module.exports = router;
