const db = require("../models");
 
async function isAuthenticated(req, res, next) {
  try {
    if (!req.session.user) {
      return handleUnauth(req, res);
    }

    const user = await db.User.findByPk(req.session.user.id);

    if (!user || user.status !== 'active') {
      req.session.destroy();
      return handleUnauth(req, res);
    }

    req.user = user;

    return next();
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
}

function handleUnauth(req, res) {
  if (isApiRequest(req)) {
    return res.status(401).json({
      success: false,
      message: "Vui lòng đăng nhập",
    });
  }
  return res.redirect("/login");
}

function isApiRequest(req) {
  return (
    req.xhr || 
    req.headers.accept?.includes("application/json") ||
    req.originalUrl.startsWith("/api")
  );
}

module.exports = { isAuthenticated };