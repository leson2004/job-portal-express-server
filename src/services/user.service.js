const userModel = require("../models/user.model");
const getUserByEmail = async (email) => {
  try {
    const user = await userModel.findOne({ where: { email } });
    return user;
  } catch (err) {
    console.log("Error in getUserByEmail:", err);
    throw err;
  }
};
