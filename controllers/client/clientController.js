const { QueryTypes } = require("sequelize");
const db = require("../../models");
const examUserService = require('../../services/client/exam.service');
const examAttemptService = require('../../services/client/examAttempt.service');
const subjectService = require('../../services/client/subject.service');

const { Sequelize } = require('sequelize');



exports.index = async (req, res) => {
  try {
    const data = await examUserService.getUserExams(req.query);
    res.render('client/index', { data });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering index page');
  }
};

exports.lamBai = async (req, res) => {
  const id = req.query.examId
  try {
    const exam = await examUserService.getExamDetailUser(id);
    res.render('client/lam-bai', { exam });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering exam page');
  }
};


exports.allExams = async (req, res) => {
  try {
    const data = await examUserService.getUserExams(req.query);
    const data1 = await subjectService.getAllSubjects();
    const total = await examUserService.countTotalExams();
    res.render('client/de-thi-all', { data, data1, total, query: req.query });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering all exams page');
  }
};


exports.ketQua = async (req, res) => {
  const query = req.query;
  try {
    const data = await examAttemptService.getDetailAttempt(query);
    res.render('client/ket-qua', { data });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering exam page');
  }
};

exports.ketQuaChiTiet = async (req, res) => {
  const query = req.query;
  try {
    const data = await examAttemptService.getDetailAttempt(query);
    res.render('client/ket-qua-chi-tiet', { exam: data.exam, exam_attempt: data.exam_attempt });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error rendering exam page');
  }
};

exports.profile = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    const userId = req.session.user.id;
    const user = await db.User.findByPk(userId);
    const totalAttempts = await db.ExamAttempt.count({
      where: { user_id: userId }
    });
    const avgScoreResult = await db.sequelize.query(
      `SELECT AVG(score) as avgScore FROM exam_attempts WHERE user_id = ?`,
      { replacements: [userId], type: QueryTypes.SELECT }
    );
    const avgScore = (avgScoreResult[0]?.avgScore || 0).toFixed(2);
    res.render('client/profile', {
      totalAttempts,
      avgScore
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Lỗi server');
  }
};
 
exports.renderLogin = (req, res) => {
  res.render('login');
};
