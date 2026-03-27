const express = require('express');
const router = express.Router();
const clientController = require('../../controllers/client/clientController');
const { isAuthenticated } = require('../../middlewares/auth'); 

router.get('/login', clientController.renderLogin);
router.get('/', clientController.index);
router.get('/lam-bai', clientController.lamBai); 
router.get('/all', clientController.allExams);
router.get('/ket-qua', clientController.ketQua);
router.get('/ket-qua-chi-tiet', clientController.ketQuaChiTiet);
router.get('/profile', isAuthenticated, clientController.profile);

module.exports = router;
