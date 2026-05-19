const userRoutes = require("./users.route");

const routes = (app) => {
  app.use("/api/users", userRoutes);
};
module.exports = routes;
