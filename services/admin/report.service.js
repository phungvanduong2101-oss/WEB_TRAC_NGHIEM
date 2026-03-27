const { Op } = require("sequelize");
const db = require("../../models"); // Đường dẫn tới file index models của bạn

exports.getReports = async (query) => {
    const page = parseInt(query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    const { keyword, status, dateFrom, dateTo, sort } = query;

    // ===== Xây dựng điều kiện WHERE =====
    const where = {};

    if (keyword) {
        where.content = { [Op.like]: `%${keyword}%` };
    }

    if (status) {
        where.status = status;
    }

    if (dateFrom && dateTo) {
        where.created_at = { [Op.between]: [dateFrom, dateTo] };
    } else if (dateFrom) {
        where.created_at = { [Op.gte]: dateFrom };
    } else if (dateTo) {
        where.created_at = { [Op.lte]: dateTo };
    }

    // ===== Xây dựng điều kiện SORT =====
    let order = [["created_at", "DESC"]];
    switch (sort) {
        case "oldest":
            order = [["created_at", "ASC"]];
            break;
        case "status_asc":
            order = [["status", "ASC"]];
            break;
        case "status_desc":
            order = [["status", "DESC"]];
            break;
    }

    // ===== Thực thi QUERY =====
    const { rows, count } = await db.Report.findAndCountAll({
        where,
        include: [
            {
                model: db.User,
                attributes: ["id", "display_name"]
            },
            {
                model: db.Exam,
                attributes: ["id", "title"]
            }
        ],
        order,
        limit,
        offset
    });

    return {
        reports: rows,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalItems: count
    };
};
