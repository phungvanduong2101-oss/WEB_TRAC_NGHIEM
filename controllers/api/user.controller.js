const db = require("../../models"); 
const { Op } = require("sequelize"); 
const { QueryTypes } = require("sequelize"); 
const { User } = require("../../models");  
const userService = require("../../services/admin/user.service"); 

exports.getUsers = async (req, res) => {
    try {
        const result = await userService.getUsers(req.query);
        res.json({
            success: true,
            ...result
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Error fetching users"
        });
    }
};

exports.getUserById = async (req, res) => {
    const { id } = req.params;
    try {
        const user = await userService.getUserById(id);
        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error fetching user"
        });
    }
};
  
exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { display_name, email, role, status } = req.body;

    try {
        const updatedUser = await userService.updateUser(id, { display_name, email, role, status });
        res.json({
            success: true,
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error updating user"
        });
    }
};

exports.lockUser = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await userService.lockUser(id);
        res.json({
            success: true,
            message: "User locked successfully",
            user
        });
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error locking user"
        });
    }
};


exports.unlockUser = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await userService.unlockUser(id);
        res.json({
            success: true,
            message: "User unlocked successfully",
            user
        });
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error unlocking user"
        });
    }
}; 
