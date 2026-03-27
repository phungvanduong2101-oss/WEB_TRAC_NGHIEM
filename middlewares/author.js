function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === 'admin') {
    next();
  } else {
    res.status(403).send('Bạn không có quyền truy cập'); 
  } 
}

module.exports = { isAdmin };