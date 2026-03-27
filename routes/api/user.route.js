const express = require("express");
const router = express.Router();
const userController = require("../../controllers/api/user.controller");  
const { isAuthenticated } = require("../../middlewares/auth"); 
const { isAdmin } = require("../../middlewares/author");  

 
router.use(isAuthenticated);
router.use(isAdmin);
router.get("/users", userController.getUsers); 
router.get("/users/:id", userController.getUserById); 
router.put("/users/:id", userController.updateUser); 
router.patch("/users/:id/lock", userController.lockUser); 
router.patch("/users/:id/unlock", userController.unlockUser); 

module.exports = router;