const db = require("../../models");
const { Op } = require("sequelize");
const { QueryTypes } = require("sequelize");
const fs = require("fs");
const path = require("path");
const examAdminService = require("../../services/admin/exam.service");
const examUserService = require("../../services/client/exam.service"); 

exports.getExams = async (req, res) => {
  try {
    const role = req.session.user?.role || "user";  
    if(role === "admin") {
    const data = await examAdminService.getAdminExams(req.query);
    return res.json({
      success: true,
      ...data
    });
    } 

    const data = await examUserService.getUserExams(req.query);
    return res.json({
      success: true,
      ...data
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Error fetching exams"
    });
  }
};


exports.getExamDetail = async (req, res) => {
    try {
        const id = req.params.id || req.query.examId;
        if (!id) {
            return res.status(400).json({ success: false, message: "Thiếu ID kỳ thi" });
        }
        let exam;
        const role = req.session.user?.role || "user"; 
        if (role === "admin") {
            exam = await examAdminService.getExamDetailAdmin(id);
        } else {
            exam = await examUserService.getExamDetailUser(id);
        }
        if (!exam) {
            return res.status(404).json({ success: false, message: "Không tìm thấy kỳ thi" });
        }
        return res.json({ success: true, data: exam });
    } catch (err) {
        console.error("Error at getExamDetail:", err);
        return res.status(500).json({ success: false, error: "Internal Server Error" });
    }
}; 


exports.createExam = async (req, res) => {   
  const { title, subject_id, total_questions, duration_minutes, status, answer_key } = req.body;  
  try{ 
      const pdf_url = req.file ? `/uploads/${req.file.filename}` : null; 
      if (!pdf_url) {
        return res.status(400).json({ success: false, error: "PDF file is required" });
      }  

      const newExam = await db.Exam.create({
          subject_id: subject_id,
          title: title, 
          pdf_url: pdf_url, 
          answer_key: answer_key,
          total_questions: total_questions,  
          duration_minutes: duration_minutes, 
          status: status, 
          created_at: new Date(), 
          created_by: req.session.user.id
      }); 
      res.json({ success: true, data: newExam });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Error creating exam" });
  }
} 

exports.updateExam = async (req, res) => {   
   const { title, subject_id, total_questions, duration_minutes, status, answer_key } = req.body; 
    const id = Number(req.params.id); 
    try{ 
        const exam = await db.Exam.findByPk(id);
        if (!exam) {
          return res.status(404).json({ success: false, error: "Exam not found" });
        } 
        let pdf_url = exam.pdf_url;
        if (req.file) {
          if (pdf_url) {
            const oldRelativePath = pdf_url.replace(/^\//, "");
            const oldPath = path.join(__dirname, "../../", oldRelativePath);
            if (fs.existsSync(oldPath)) {
              fs.unlinkSync(oldPath);
            }
          }
          pdf_url = `/uploads/${req.file.filename}`;
        } 
        await exam.update({
            subject_id: subject_id,
            title: title, 
            pdf_url: pdf_url,
            answer_key: answer_key,
            total_questions: total_questions, 
            duration_minutes: duration_minutes,
            status: status, 
        });
        res.json({ success: true});
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: "Error updating exam" });
    } 
} 

exports.deleteExam = async (req, res) => {  
  const id = Number(req.params.id);
  try {
    const exam = await db.Exam.findByPk(id);  
    const examAttempts = await db.ExamAttempt.findOne({ where: { exam_id: id } });
    if (examAttempts) {
      return res.status(400).json({ success: false, error: "đề thi đã có bài làm" });
    }
    if (!exam) {
      return res.status(404).json({ success: false, error: "Exam not found" });
    } 
    if (exam.pdf_url) {
      const relativePath = exam.pdf_url.replace(/^\//, "");
      const filePath = path.join(__dirname, "../../", relativePath); 
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      } 
    }
    await exam.destroy();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Error deleting exam" });
  } 

}