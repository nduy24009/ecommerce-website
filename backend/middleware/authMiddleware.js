const adminCheck = async (req, res, next) => {
  const role = req.headers.role;
  if (role !== "admin") return res.status(403).json({ message: "Không có quyền" });
  next();
};

module.exports = { adminCheck };
