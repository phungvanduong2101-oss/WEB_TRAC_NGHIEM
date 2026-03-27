const db = require("../../models"); 
const { Op } = require("sequelize"); 
const { QueryTypes } = require("sequelize"); 
const { Subject } = require("../../models");  
const subjectAdminService = require("../../services/admin/subject.service"); 

exports.getSubjects = async (req, res) => {
    try {
        const data = await subjectAdminService.getSubjectsService(req.query);

        res.json({
            success: true,
            ...data
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Error fetching subjects"
        });
    }
};


exports.getSubjectById = async (req, res) => {
    const { id } = req.params;

    try {
        const subject = await subjectAdminService.getSubjectByIdService(id);
        res.json({
            success: true,
            subject
        });

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error fetching subject"
        });
    }
};

exports.createSubject = async (req, res) => {
    try {
        const subject = await subjectAdminService.createSubjectService({
            name: req.body.name,
            userId: req.session.user.id
        });
        res.status(201).json({
            success: true,
            subject
        });
    } catch (err) {
        console.error(err);

        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error creating subject"
        });
    }
};

exports.updateSubject = async (req, res) => {
    try {
        const subject = await subjectAdminService.updateSubjectService({
            id: req.params.id,  
            name: req.body.name
        });

        res.json({
            success: true,
            subject
        });

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error updating subject"
        });
    }
};
 
exports.deleteSubject = async (req, res) => {
    try {
        await subjectAdminService.deleteSubjectService(req.params.id);

        res.json({
            success: true,
            message: "Subject deleted successfully"
        });

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error deleting subject"
        });
    }
};