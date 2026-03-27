const { Op } = require("sequelize");
const db = require("../../models");
const { fn, col } = require("sequelize");

exports.getAllAttempts = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const offset = (page - 1) * limit;
  const keyword = (query.keyword || "").trim();
  const userId = query.userId || query.user_id || "";
  const examId = query.examId || query.exam_id || "";
  const scoreMinRaw = query.scoreMin !== undefined ? query.scoreMin : query.score_min;
  const scoreMaxRaw = query.scoreMax !== undefined ? query.scoreMax : query.score_max;
  let scoreMin = scoreMinRaw !== undefined && scoreMinRaw !== "" ? Number(scoreMinRaw) : null;
  let scoreMax = scoreMaxRaw !== undefined && scoreMaxRaw !== "" ? Number(scoreMaxRaw) : null;
  if (scoreMin !== null && Number.isNaN(scoreMin)) scoreMin = null;
  if (scoreMax !== null && Number.isNaN(scoreMax)) scoreMax = null;
  const dateFrom = query.dateFrom || query.date_from || "";
  const dateTo = query.dateTo || query.date_to || "";
  const sort = query.sort || "newest";
  const where = {};
  if (keyword) {
    const orConditions = [];
    if (!Number.isNaN(Number(keyword))) orConditions.push({ id: Number(keyword) });
    orConditions.push(
      { ["$User.display_name$"]: { [Op.like]: `%${keyword}%` } },
      { ["$User.email$"]: { [Op.like]: `%${keyword}%` } },
      { ["$Exam.title$"]: { [Op.like]: `%${keyword}%` } }
    );
    where[Op.or] = orConditions;
  }

  if (userId) where.user_id = userId;
  if (examId) where.exam_id = examId;

  const scoreWhere = {};
  if (scoreMin !== null) scoreWhere[Op.gte] = scoreMin;
  if (scoreMax !== null) scoreWhere[Op.lte] = scoreMax;
  if (Object.keys(scoreWhere).length > 0 || Object.getOwnPropertySymbols(scoreWhere).length > 0) {
    where.score = scoreWhere;
  }


  if (dateFrom || dateTo) {
    where.submitted_at = {};
    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      where.submitted_at[Op.gte] = from;
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      where.submitted_at[Op.lte] = to;
    }
    if (Object.keys(where.submitted_at).length === 0) delete where.submitted_at;
  }

  let order = [["submitted_at", "DESC"], ["id", "DESC"]];
  switch (sort) {
    case "oldest":
      order = [["submitted_at", "ASC"], ["id", "ASC"]];
      break;
    case "score_desc":
      order = [["score", "DESC"], ["submitted_at", "DESC"]];
      break;
    case "score_asc":
      order = [["score", "ASC"], ["submitted_at", "DESC"]];
      break;
  }

  const { rows, count } = await db.ExamAttempt.findAndCountAll({
    where,
    include: [
      { model: db.User, attributes: ["id", "display_name", "email"] },
      { model: db.Exam, attributes: ["id", "title"] }
    ],
    order,
    limit,
    offset,
    distinct: true,
  });

  const totalPages = Math.max(1, Math.ceil(count / limit));

  return { rows, count, currentPage: page, totalPages };
}; 


exports.countAttempts = async () => {
  return await db.ExamAttempt.count();
} 

exports.getRecentAttempts = async () => {
  return await db.ExamAttempt.findAll({
    include: [
      { model: db.User, attributes: ["id", "display_name", "email"] },
      { model: db.Exam, attributes: ["id", "title"] }
    ],
    limit: 9,
    order: [["submitted_at", "DESC"]]
  });
};