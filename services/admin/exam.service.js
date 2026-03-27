const { Op } = require("sequelize");
const db = require("../../models");
const { QueryTypes } = require("sequelize"); 
const { fn, col } = require("sequelize");


exports.getExamDetailAdmin = async (id) => {
  const exam = await db.sequelize.query(
    `SELECT exams.title, exams.duration_minutes,  
            exams.pdf_url, exams.total_questions,
            subjects.name AS subject_name, subjects.id AS subject_id,
            exams.status, exams.answer_key
     FROM exams
     JOIN subjects ON exams.subject_id = subjects.id
     WHERE exams.id = :id`,
    {
      replacements: { id },
      type: QueryTypes.SELECT
    }
  );

  return exam.length ? exam[0] : null;
}; 


exports.getAdminExams = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = 12;
  const offset = (page - 1) * limit;

  const keyword = (query.keyword || "").trim();
  const subjectId = query.subjectId || query.subject || "";
  const status = query.status || "";
  const dateFrom = query.dateFrom || "";
  const dateTo = query.dateTo || "";
  const sort = query.sort || "newest";
  const createdBy = query.createdBy || ""; // <-- filter theo người tạo
  const where = {};

  // 🔹 keyword
  if (keyword) {
    where.title = { [Op.like]: `%${keyword}%` };
  }

  // 🔹 subject
  if (subjectId) {
    where.subject_id = subjectId;
  }

  // 🔹 status
  if (status) {
    where.status = status;
  }

  // 🔹 filter theo ngày
  if (dateFrom || dateTo) {
    where.created_at = {};
    if (dateFrom) {
      where.created_at[Op.gte] = new Date(dateFrom);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      where.created_at[Op.lte] = to;
    }
  } 

  // 🔹 filter theo người tạo
  if (createdBy) {
    where.created_by = createdBy;
  }

  // 🔹 sort
  let order = [["created_at", "DESC"], ["id", "DESC"]];
  switch (sort) {
    case "oldest":
      order = [["created_at", "ASC"], ["id", "ASC"]];
      break;
    case "title_asc":
      order = [["title", "ASC"], ["id", "ASC"]];
      break;
    case "title_desc":
      order = [["title", "DESC"], ["id", "DESC"]];
      break;
  }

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

exports.getAdminCreateExam = async () => {
  try {
    const users = await db.User.findAll({
      include: [
        {
          model: db.Exam,
          attributes: [],
          required: true // chỉ lấy user có ít nhất 1 đề
        }
      ],
      attributes: ["id", "display_name"],
      group: ["User.id"],
      order: [["display_name", "ASC"]]
    });

    return users;
  } catch (err) {
    console.error("Error in getAdminCreateExam:", err);
    throw err;
  }
}; 

exports.countExams = async () => {
  return await db.Exam.count(); 
}; 


exports.getTopExams = async () => {
  const [results] = await db.sequelize.query(`
    SELECT 
        e.id,
        e.title,
        COUNT(a.id) AS attempt_count
    FROM exams e
    LEFT JOIN exam_attempts a 
        ON e.id = a.exam_id
    GROUP BY e.id, e.title
    ORDER BY attempt_count DESC
    LIMIT 10
  `);

  return results;
};