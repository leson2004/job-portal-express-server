const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { jwtDecode } = require("jwt-decode");
const { AuthFailureError } = require("../core/errorResponse");
const apiKey = require("../model/apiKey.model");

const createAccessKey = async (userId) => {
  try {
    const findApiKey = await apiKey.findOne({ userId });
    if (findApiKey) {
      return findApiKey;
    }
    const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    const privateKeyPem = privateKey.export({ type: "pkcs8", format: "pem" });
    const publicKeyPem = publicKey.export({ type: "spki", format: "pem" });
    const newApiKey = await apiKey({
      userId,
      publicKey: publicKeyPem,
      privateKey: privateKeyPem,
    }).save();
    return newApiKey;
  } catch (error) {
    console.log("Error in createAccessKey:", error);
  }
};

const createAccessToken = async (payload) => {
  try {
    const findApiKey = await apiKey.findOne({ userId: payload.id });
    if (!findApiKey?.privateKey) {
      throw new Error("Private key not found for user");
    }
    return await jwt.sign(payload, findApiKey.privateKey, {
      algorithm: "RS256",
      expiresIn: "15m",
    });
  } catch (error) {
    console.log("Error in createAccessToken:", error);
  }
};
const createRefreshToken = async (payload) => {
  const findApiKey = await apiKey.findOne({ userId: payload.id });
  if (!findApiKey?.privateKey) {
    throw new Error("Private key not found for user");
  }
  return await jwt.sign(payload, findApiKey.privateKey, {
    algorithm: "RS256",
    expiresIn: "7d",
  });
};
const verifyToken = async (token) => {
  try {
    const userId = jwtDecode(token).id;
    const findApiKey = await apiKey.findOne({ userId });
    if (!findApiKey?.publicKey) {
      throw new Error("Public key not found for user");
    }
    return await jwt.verify(token, findApiKey.publicKey, {
      algorithms: ["RS256"],
    });
  } catch (error) {
    throw new AuthFailureError("Vui lòng đăng nhập lại");
  }
};
const setCookies = (res, token, refreshToken) => {
  const isProduction = process.env.NODE_ENV === "production";
  
  res.cookie("accessToken", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "Strict",
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.cookie("loggedIn", true, {
    httpOnly: false,
    secure: isProduction,
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
module.exports = {
  createAccessKey,
  createAccessToken,
  createRefreshToken,
  verifyToken,
  setCookies,
};
