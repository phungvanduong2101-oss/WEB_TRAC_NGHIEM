module.exports = (sequelize, DataTypes) => {
  const ExamAttempt = sequelize.define('ExamAttempt', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    exam_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    user_answers: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    score: {
      type: DataTypes.FLOAT
    },
    submitted_at: {
      type: DataTypes.DATE
    }
  }, {
    tableName: 'exam_attempts',
    timestamps: false
  });

  return ExamAttempt;
};
