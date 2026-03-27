const db = require("../../models"); 
const { Op } = require("sequelize"); 
const { QueryTypes } = require("sequelize"); 
const { Report } = require("../../models");  
const reportAdminService = require("../../services/admin/report.service"); 


exports.getReportById = async (req, res) => {
    const { id } = req.params; 
    try {
        const report = await db.Report.findByPk(id); 
        if (!report) { 
            return res.status(404).json({ success: false, message: `Report not found id=${id}` }); 
        } 
        res.json({ success: true, report }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error fetching report' }); 
    } 
}; 

exports.createReport = async (req, res) => {
   // tạo báo cáo 
    const { exam_attempt_id, content } = req.body; 
    if (!exam_attempt_id || !content) {
        return res.status(400).json({ success: false, message: 'Missing exam attempt or content' });
    } 
    try { 
        const examAttempt = await db.ExamAttempt.findByPk(exam_attempt_id); 
        if (!examAttempt) { 
            return res.status(404).json({ success: false, message: `Exam attempt not found id=${exam_attempt_id}` }); 
        } 
        if (!req.session.user) {
            return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
        }
        const report = await db.Report.create({ 
            user_id: req.session.user.id, 
            exam_id: examAttempt.exam_id,
            content, 
            created_at: new Date() 
        }); 
        res.json({ success: true, reportId: report.id }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error creating report' }); 
    } 
}; 

exports.updateReportStatus = async (req, res) => {  
    const { id } = req.params;
    const { status } = req.body; 
        if (!['pending', 'resolved'].includes(status)) { 
            return res.status(400).json({ success: false, message: 'Invalid status value' }); 
        }
    try { 
        const report = await db.Report.findByPk(id); 
        if (!report) { 
            return res.status(404).json({ success: false, message: `Report not found id=${id}` }); 
        } 
        report.status = status; 
        await report.save(); 
        res.json({ success: true, message: 'Report status updated' }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error updating report status' }); 
    }
} 

exports.deleteReport = async (req, res) => {  
    const { id } = req.params;
    try { 
        const report = await db.Report.findByPk(id); 
        if (!report) { 
            return res.status(404).json({ success: false, message: `Report not found id=${id}` }); 
        } 
        await report.destroy(); 
        res.json({ success: true, message: 'Report deleted' }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error deleting report' }); 
    }
}