const { Op } = require("sequelize");
const db = require("../../models");
const Subject = db.Subject;

exports.getSubjectsService = async (query) => {
    const page = parseInt(query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const keyword = query.keyword || "";
    const dateFrom = query.dateFrom || "";
    const dateTo = query.dateTo || "";
    const sort = query.sort || "newest";
    const createdBy = query.createdBy || ""; // <-- filter theo người tạo
    
    // ==========================
    // WHERE CONDITION
    // ==========================
    const whereClause = {};

    // filter theo tên
    if (keyword) {
        whereClause.name = {
            [Op.like]: `%${keyword}%`
        };
    }

    // filter theo ngày
    if (dateFrom && dateTo) {
        whereClause.created_at = {
            [Op.between]: [dateFrom, dateTo]
        };
    } else if (dateFrom) {
        whereClause.created_at = {
            [Op.gte]: dateFrom
        };
    } else if (dateTo) {
        whereClause.created_at = {
            [Op.lte]: dateTo
        };
    }

    // filter theo người tạo
    if (createdBy) {
        whereClause.created_by = createdBy;
    }

    // ==========================
    // SORT
    // ==========================
    let orderClause = [];

    switch (sort) {
        case "oldest":
            orderClause = [["created_at", "ASC"]];
            break;
        case "name_asc":
            orderClause = [["name", "ASC"]];
            break;
        case "name_desc":
            orderClause = [["name", "DESC"]];
            break;
        default:
            orderClause = [["created_at", "DESC"]];
    }

    // ==========================
    // QUERY DB
    // ==========================
    const totalSubjects = await Subject.count({
        where: whereClause
    });

    const totalPages = Math.ceil(totalSubjects / limit);

    const subjects = await Subject.findAll({
        where: whereClause,
        order: orderClause,
        limit,
        offset
    });

    return {
        subjects,
        currentPage: page,
        totalPages
    };
};

exports.getSubjectByIdService = async (id) => {
    const subject = await Subject.findByPk(id);

    if (!subject) {
        const error = new Error(`Subject not found id=${id}`);
        error.status = 404;
        throw error;
    }

    return subject;
}; 

exports.createSubjectService = async ({ name, userId }) => {
    // ✅ validate
    if (!name || !name.trim()) {
        const error = new Error("Name is required");
        error.status = 400;
        throw error;
    }

    // (optional) tránh trùng tên
    const existed = await Subject.findOne({
        where: { name: name.trim() }
    });

    if (existed) {
        const error = new Error("Subject already exists");
        error.status = 400;
        throw error;
    }

    const subject = await Subject.create({
        name: name.trim(),
        created_at: new Date(),
        created_by: userId
    });

    return subject;
}; 

exports.updateSubjectService = async ({ id, name }) => {
    // ✅ validate
    if (!id || isNaN(id)) {
        const error = new Error("Invalid subject id");
        error.status = 400;
        throw error;
    }

    if (!name || !name.trim()) {
        const error = new Error("Name is required");
        error.status = 400;
        throw error;
    }

    const subject = await Subject.findByPk(id);

    if (!subject) {
        const error = new Error("Subject not found");
        error.status = 404;
        throw error;
    }

    // (optional) check trùng tên
    const existed = await Subject.findOne({
        where: {
            name: name.trim(),
            id: { [Op.ne]: id } // khác chính nó
        }
    });

    if (existed) {
        const error = new Error("Subject name already exists");
        error.status = 400;
        throw error;
    }

    await subject.update({
        name: name.trim()
    });

    return subject;
};     


exports.deleteSubjectService = async (id) => {
    // validate
    if (!id || isNaN(id)) {
        const error = new Error("Invalid subject id");
        error.status = 400;
        throw error;
    }

    // check có exam không (tối ưu bằng count)
    const examCount = await db.Exam.count({
        where: { subject_id: id }
    });

    if (examCount > 0) {
        const error = new Error("Cannot delete subject with associated exams");
        error.status = 400;
        throw error;
    }

    const subject = await Subject.findByPk(id);

    if (!subject) {
        const error = new Error("Subject not found");
        error.status = 404;
        throw error;
    }

    await subject.destroy();

    return true;
}; 

exports.getAllSubjectCreators = async () => {
    return await db.User.findAll({
        attributes: ["id", "display_name"], //  lấy id + name
        include: [
            {
                model: db.Subject,
                attributes: [],
                required: true // chỉ lấy user có tạo subject
            }
        ],
        group: ["User.id"]
    });
}; 

exports.countSubjects = async () => {
    return await Subject.count();
};