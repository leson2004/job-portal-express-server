const UserService = require("../services/user.service");
const { OK } = require("../core/successResponse");
const { BadRequestError } = require("../core/errorResponse");
const { setCookies } = require("../util/jwt");
// const getUser = async (req, res) => {
//   try {
//     const data = await UserService.getAllUsers();
//     res.status(200).json(data);
//   } catch (error) {
//     console.log("Error in getUser controller:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };
class UserController {
  async createNewUser(req, res) {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      throw new BadRequestError("vui long nhap du thong tin");
    }
    const { accessToken, refreshToken } = await UserService.createNewUser({
      fullName,
      email,
      password,
    });
    await setCookies(res, accessToken, refreshToken);
    return new OK({
      message: "đăng ký thành công",
    }).send(res);
  }
  async refreshToken(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) {
        throw new BadRequestError("Vui lòng đăng nhập lại");
      }
      const accessToken = await UserService.refreshToken(refreshToken);
      const isProduction = process.env.NODE_ENV === "production";

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "Strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("loggedIn", true, {
        httpOnly: false,
        secure: isProduction,
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      // const data = {
      //   token,
      // };
      return new OK({ message: "success" }).send(res);
    } catch (error) {
      return new BadRequestError(error.message).send(res);
    }
  }
  async login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new BadRequestError("Vui lòng nhập đầy đủ thông tin");
    }
    const { accessToken, refreshToken, user } = await UserService.login(
      email,
      password,
    );
    // xóa password
    delete user.password;
    await setCookies(res, accessToken, refreshToken);
    return new OK({
      message: "đăng nhập thành công",
      metadata: user,
    }).send(res);
  }
  async loginGoogle(req, res) {
    console.log("LOGIN GOOGLE RUNNING");
    try {
      const { token } = req.body;
      if (!token) {
        throw new BadRequestError("Vui lòng cung cấp token");
      }
      const { accessToken, refreshToken } =
        await UserService.loginGoogle(token);
      await setCookies(res, accessToken, refreshToken);
      return new OK({ message: "đăng nhập thành công" }).send(res);
    } catch (error) {
      next(error);
    }
  }
  async authUser(req, res) {
    const { id } = req.user;
    const user = await UserService.authUser(id);
    delete user.password;
    return new OK({
      message: "success",
      metadata: user,
    }).send(res);
  }
}
module.exports = new UserController();
