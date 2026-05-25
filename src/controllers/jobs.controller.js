const { OK } = require("../core/successResponse");
const jobsService = require("../services/jobs.service");

class JobController {
  async getAllJob(req, res) {
    const dataJobs = await jobsService.getAllJobs();
    return new OK({ metadata: dataJobs }).send(res);
  }

  async getDashboardStats(req, res) {
    const data = await jobsService.getPublicDashboardStats();
    return new OK({
      message: "Get public dashboard stats successfully",
      metadata: data,
    }).send(res);
  }
}
module.exports = new JobController();
