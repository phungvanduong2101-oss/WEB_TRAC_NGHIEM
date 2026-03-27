 
const { Op } = require("sequelize");
const db = require("../../models");
const { QueryTypes } = require("sequelize"); 
 
exports.getExamDetailUser = async (id) => {
  const exam = await db.sequelize.query(
    `SELECT exams.title, exams.duration_minutes,  
            exams.pdf_url, exams.total_questions,
            subjects.name AS subject_name, subjects.id AS subject_id,
            exams.status
     FROM exams
     JOIN subjects ON exams.subject_id = subjects.id
     WHERE exams.id = :id
       AND exams.status = 'published'`,
    {
      replacements: { id },
      type: QueryTypes.SELECT
    }
  );

  return exam.length ? exam[0] : null;
};      


exports.countTotalExams = async () => { 
  const count = await db.Exam.count({ where: { status: "published" } });
  return count;
}; 
  

exports.getUserExams = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = 12;
  const offset = (page - 1) * limit;

  const keyword = (query.keyword || "").trim();
  const subjectId = query.subjectId || query.subject || "";

  const where = {
    status: "published" // user chỉ xem exam published
  };

  // 🔹 keyword
  if (keyword) {
    where.title = { [Op.like]: `%${keyword}%` };
  }

  // 🔹 subject
  if (subjectId) {
    where.subject_id = subjectId;
  }

  // 🔹 sort mặc định newest
  const order = [["created_at", "DESC"], ["id", "DESC"]];

  const { rows, count } = await db.Exam.findAndCountAll({
    where,
    include: [
      {
        model: db.Subject,
        as: "Subject",
        attributes: ["id", "name"]
      }
    ],
    order,
    limit,
    offset
  });

  return {
    exams: rows,
    currentPage: page,
    totalPages: Math.ceil(count / limit)
  };
}; 
 



