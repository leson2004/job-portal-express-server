const bcrypt = require("bcrypt");
const { jwtDecode } = require("jwt-decode");
const modelUser = require("../model/user.model");
const {
  createAccessKey,
  createRefreshToken,
  createAccessToken,
  verifyToken,
} = require("../util/jwt");
const {
  ConflictRequestError,
  AuthFailureError,
} = require("../core/errorResponse");
const userModel = require("../model/user.model");

const saltRounds = 10;
class UserService {
  async getAllUsers() {}
  async createNewUser(data) {
    const { fullName, email, password } = data;
    const checkEmail = await modelUser.findOne({ email });
    if (checkEmail) {
      throw new ConflictRequestError("email da ton tai");
    }
    const hash = await bcrypt.hash(password, saltRounds);
    // tao moi user
    const newUser = await modelUser.create({
      fullName,
      email,
      password: hash,
      typeLogin: "email",
    });
    // dki thanh cong tu login
    await createAccessKey(newUser._id);
    const accessToken = await createAccessToken({ id: newUser._id });
    const refreshToken = await createRefreshToken({ id: newUser._id });
    return { accessToken, refreshToken };
  }
  async getAllUsers() {
    try {
      const users = await modelUser.find();
      return users;
    } catch (error) {
      console.log("Error in getAllUsers:", error);
      throw error;
    }
  }
  async login(email, password) {
    const user = await modelUser.findOne({ email });
    if (!user) {
      throw new AuthFailureError("Email hoặc mật khẩu không đúng"); // cần cofnfig return res trả về client
    }
    // hàm kiểm tra password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AuthFailureError("Email hoặc mật khẩu không đúng"); // cần cofnfig return res trả về client
    }
    await createAccessKey(user._id);
    const accessToken = await createAccessToken({ id: user._id });
    const refreshToken = await createRefreshToken({ id: user._id });
    return { accessToken, refreshToken, user };
  }
  async loginGoogle(token) {
    if (!token || typeof token !== "string") {
      throw new AuthFailureError("Google token must be a non-empty string");
    }
    console.log("token", token);

    const payload = jwtDecode(token);
    console.log("payload", payload);
    const email = payload.email;
    const username =
      payload.name ||
      payload.given_name ||
      payload.family_name ||
      payload.username;
    if (!email) {
      throw new AuthFailureError(
        "Google token payload does not contain an email",
      );
    }
    const user = await modelUser.findOne({ email });
    if (user) {
      await createAccessKey(user._id);
      const accessToken = await createAccessToken({ id: user._id });
      const refreshToken = await createRefreshToken({ id: user._id });
      return { accessToken, refreshToken };
    } else {
      const newUser = await modelUser.create({
        fullName: username || email,
        email,
        typeLogin: "google",
      });
      await createAccessKey(newUser._id);
      const accessToken = await createAccessToken({ id: newUser._id });
      const refreshToken = await createRefreshToken({ id: newUser._id });
      return { accessToken, refreshToken };
    }
  }
  async refreshToken(refreshToken) {
    const token = await verifyToken(refreshToken);
    const user = await modelUser.findOne({ _id: token.id });
    const accessToken = await createAccessToken({ id: user._id });
    return accessToken;
  }
  async authUser(id) {
    const findUser = await userModel.findOne({ _id: id });
    if (!findUser) {
      throw new AuthFailureError("User không tồn tại");
    }
    return findUser;
  }
}

module.exports = new UserService();
