module.exports = (sequelize, DataTypes) => {
  const Exam = sequelize.define('Exam', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    subject_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    created_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    pdf_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    answer_key: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    total_questions: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('published','hidden'),
      defaultValue: 'published'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'exams',
    timestamps: false
  });

  return Exam;
};
