const { Op } = require("sequelize");
const db = require("../../models"); 
const User = db.User; 

exports.getUsers = async (query) => {
    const page = parseInt(query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    const keyword = query.keyword || "";
    const role = query.role || "";
    const status = query.status || "";
    const dateFrom = query.dateFrom || "";
    const dateTo = query.dateTo || "";
    const sort = query.sort || "newest";

    const whereClause = {};

    // =====================
    // SEARCH
    // =====================
    if (keyword) {
        whereClause[Op.or] = [
            { display_name: { [Op.like]: `%${keyword}%` } },
            { email: { [Op.like]: `%${keyword}%` } }
        ];
    }

    // =====================
    // ROLE FILTER
    // =====================
    if (role) {
        whereClause.role = role;
    }

    // =====================
    // STATUS FILTER
    // =====================
    if (status && ["active", "locked"].includes(status)) {
        whereClause.status = status;
    }

    // =====================
    // DATE FILTER
    // =====================
    if (dateFrom || dateTo) {
        whereClause.created_at = {};

        if (dateFrom) {
            whereClause.created_at[Op.gte] = new Date(dateFrom);
        }

        if (dateTo) {
            const endDate = new Date(dateTo);
            endDate.setHours(23, 59, 59, 999);
            whereClause.created_at[Op.lte] = endDate;
        }
    }

    // =====================
    // SORT
    // =====================
    let orderClause = [];
    switch (sort) {
        case "oldest":
            orderClause = [["created_at", "ASC"]];
            break;
        case "email_asc":
            orderClause = [["email", "ASC"]];
            break;
        case "email_desc":
            orderClause = [["email", "DESC"]];
            break;
        default:
            orderClause = [["created_at", "DESC"]]; // sửa mặc định là newest
    }

    // =====================
    // QUERY DB
    // =====================
    const totalUsers = await db.User.count({ where: whereClause });
    const totalPages = Math.ceil(totalUsers / limit);
    const users = await db.User.findAll({
        where: whereClause,
        limit,
        offset,
        order: orderClause
    });

    return { users, totalUsers, totalPages, currentPage: page };
}; 

exports.getUserById = async (id) => {
    const user = await db.User.findByPk(id);
    if (!user) {
        // ném lỗi để controller xử lý
        const error = new Error(`User not found id=${id}`);
        error.status = 404;
        throw error;
    }
    return user;
}; 

exports.updateUser = async (id, data) => {
    const user = await db.User.findByPk(id);
    if (!user) {
        const error = new Error(`User not found id=${id}`);
        error.status = 404;
        throw error;
    }

    // Cập nhật fields nếu có
    user.display_name = data.display_name || user.display_name;
    user.email = data.email || user.email;
    user.role = data.role || user.role;

    if (data.status && ["active", "locked"].includes(data.status)) {
        user.status = data.status;
    }

    await user.save();
    return user;
}; 

exports.lockUser = async (id) => {
    const user = await db.User.findByPk(id);
    if (!user) {
        const error = new Error(`User not found id=${id}`);
        error.status = 404;
        throw error;
    }

    user.status = "locked";
    await user.save();

    return user;
};     


exports.unlockUser = async (id) => {
    const user = await db.User.findByPk(id);
    if (!user) {
        const error = new Error(`User not found id=${id}`);
        error.status = 404;
        throw error;
    }

    user.status = "active";
    await user.save();

    return user;
}; 

exports.countUsers = async () => {
    return await db.User.count();
};