const Sequelize = require('sequelize');
const dbConfig = require('../config/db.config');

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  pool: dbConfig.pool,
  logging: false,
  define: {
    underscored: true,
    freezeTableName: false
  }
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./user.model')(sequelize, Sequelize);
db.Subject = require('./subject.model')(sequelize, Sequelize);
db.Exam = require('./exam.model')(sequelize, Sequelize);
db.ExamAttempt = require('./examAttempt.model')(sequelize, Sequelize);
db.Report = require('./report.model')(sequelize, Sequelize);

// Associations
db.Subject.hasMany(db.Exam, { foreignKey: 'subject_id' });
db.Exam.belongsTo(db.Subject, { foreignKey: 'subject_id' });

// User-created objects associations
db.User.hasMany(db.Subject, { foreignKey: 'created_by' });
db.Subject.belongsTo(db.User, { foreignKey: 'created_by' });

db.User.hasMany(db.Exam, { foreignKey: 'created_by' });
db.Exam.belongsTo(db.User, { foreignKey: 'created_by' });

db.User.hasMany(db.ExamAttempt, { foreignKey: 'user_id' });
db.ExamAttempt.belongsTo(db.User, { foreignKey: 'user_id' });

db.Exam.hasMany(db.ExamAttempt, { foreignKey: 'exam_id' });
db.ExamAttempt.belongsTo(db.Exam, { foreignKey: 'exam_id' });

db.User.hasMany(db.Report, { foreignKey: 'user_id' });
db.Report.belongsTo(db.User, { foreignKey: 'user_id' });

db.Exam.hasMany(db.Report, { foreignKey: 'exam_id' });
db.Report.belongsTo(db.Exam, { foreignKey: 'exam_id' });

module.exports = db;
