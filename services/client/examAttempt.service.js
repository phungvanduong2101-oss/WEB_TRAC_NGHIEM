const db = require("../../models"); 
  

exports.getDetailAttempt = async (query) => {
  const attemptId = query.exam_attemp_id;
  const exam_attempt = await db.ExamAttempt.findByPk(attemptId); 
  const exam = await db.Exam.findByPk(exam_attempt.exam_id);
  return { 
    exam_attempt,
    exam
  }
};