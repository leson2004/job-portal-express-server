const userRoutes = require("./users.route");
const jobRouter = require("./jobs.route");
const industriesRoute = require("./industries.route");
const routes = (app) => {
  app.use("/api/users", userRoutes);
  app.use("/api/jobs", jobRouter);
  app.use("/api/industries", industriesRoute);
};
module.exports = routes;
