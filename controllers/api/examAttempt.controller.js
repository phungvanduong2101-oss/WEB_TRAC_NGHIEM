const db = require("../../models"); 
const { Op } = require("sequelize"); 
const { QueryTypes } = require("sequelize"); 
const { ExamAttempt } = require("../../models"); 
const examAttemptService = require("../../services/admin/examAttempt.service");

exports.submitExam = async (req, res) => {
   const { examId, useranswers } = req.body;
    if (!examId || !useranswers) {
        return res.status(400).json({ success: false, message: 'Missing examId or useranswers' });
    } 
    try {
        const exam = await db.Exam.findByPk(Number(examId)); 
        if (!exam) { 
            return res.status(404).json({ success: false, message: `Exam not found id=${examId}` }); 
        } 
        let cnt = 0; 
        const answers = exam.answer_key || exam.answers_key || ''; 
        for (let i = 0; i < answers.length; i++) { 
            if (answers[i] === useranswers[i]) { 
                cnt++; 
            } 
        } 
        const score = answers.length ? (cnt / answers.length) * 10 : 0; 
        const examAttempt = await db.ExamAttempt.create({ 
            user_id: req.session.user?.id || null, 
            exam_id: parseInt(examId),  
            user_answers: useranswers,
            score: parseFloat(score.toFixed(2)), 
            submitted_at: new Date() 
        }); 
        res.json({ success: true, examAttemptId: examAttempt.id }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error submitting exam attempt' }); 
    } 
};

exports.getAllAttempts = async (req, res) => {
  try {
    const data = await examAttemptService.getAllAttempts(req.query);
    const { rows, count, currentPage, totalPages } = data;
    res.json({ success: true, rows, count, currentPage, totalPages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error fetching exam attempts" });
  }
};

exports.getAttemptDetail = async (req, res) => {
    const { id } = req.params; 
    try {
        const examAttempt = await db.ExamAttempt.findByPk(id); 
        if (!examAttempt) { 
            return res.status(404).json({ success: false, message: `Exam attempt not found id=${id}` }); 
        }  
        res.json({ success: true, examAttempt }); 
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ success: false, message: 'Error fetching exam attempt' }); 
    } 
}; 

exports.getUserAttempts = async (req, res) => {
  const userId = req.session.user?.id || null;
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit; 
  try {
    const { rows, count } = await db.ExamAttempt.findAndCountAll({
      where: { user_id: userId }, 
      include: [
        {
          model: db.Exam,
          attributes: ["id", "title"]
        } 
      ],
      order: [["submitted_at", "DESC"]],
      limit: limit,
      offset: offset
    });

    return res.json({ 
      success: true,
      data: rows,
      currentPage: page,
      totalPages: Math.ceil(count / limit) 
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Error fetching user's exam attempts" });
  } 
}
