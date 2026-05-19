const { AuthFailureError } = require("../core/errorResponse");
const { verifyToken } = require("../util/jwt");
const moduleUser = require("../services/user.service");

const asyncHandler = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
const authUser = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;
    if (!token) {
      throw new AuthFailureError("Vui lòng đăng nhập lại");
    }
    console.log("Token from cookies:", token); // Debug: Kiểm tra token có tồn tại không
    const decoded = await verifyToken(token);
    console.log("Decoded token:", decoded); // Debug: Kiểm tra nội dung token đã giải mã
    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};
const authAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      throw new AuthFailureError("Vui lòng đăng nhập lại");
    }
    const decoded = await verifyToken(token);
    const { id } = decoded;
    const findUser = await moduleUser.findOne({ where: { id } });
    if (!findUser || findUser.role !== "admin") {
      throw new AuthFailureError("Bạn không có quyền truy cập");
    }
    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};
module.exports = {
  asyncHandler,
  authUser,
  authAdmin,
};
