const { QueryTypes } = require('sequelize');
const db = require('../../models');

module.exports.getAllSubjects = async () => {
  try {
    const subjects = await db.sequelize.query(`
      SELECT 
        s.id,
        s.name,
        COUNT(e.id) AS totalExam
      FROM subjects s
      LEFT JOIN exams e 
        ON e.subject_id = s.id 
        AND e.status = 'published'
      GROUP BY s.id, s.name
      ORDER BY totalExam DESC
    `, {
      type: QueryTypes.SELECT
    });

    return subjects;

  } catch (err) {
    console.error(err);
    throw err;
  }
};

