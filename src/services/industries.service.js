const industriesModel = require("../model/industries.model");
const jobModel = require("../model/job.model");
class industryService {
  async getAllCategory() {
    const data = await industriesModel.aggregate([
      {
        $lookup: {
          from: "jobs", // model trong mongoose sẽ tự chuyển job -> job thêm s
          localField: "_id",
          foreignField: "category",
          as: "jobs",
        },
      },
      {
        $addFields: {
          jobCount: { $size: "$jobs" },
        },
      },
      {
        $project: {
          jobs: 0, // ẩn danh sách job
        },
      },
    ]);
    return data;
  }
}
module.exports = new industryService();
