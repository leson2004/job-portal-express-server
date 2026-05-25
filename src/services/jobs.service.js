const jobSchema = require("../model/job.model");
const companySchema = require("../model/company.model");

class JobService {
  async getAllJobs() {
    const date = new Date();

    const jobs = await jobSchema
      .find({
        status: "active",
        $or: [
          { isBoosted: true, boostExpiry: { $gt: date } }, // boost còn hạn
          { isBoosted: false }, // job thường
        ],
      })
      .populate("companyId", "companyName companyLogo industry")
      .sort({
        isBoosted: -1, // job boost lên đầu
        boostExpiry: -1, // boost còn hạn lâu hơn đứng trước
        createdAt: -1, // job mới hơn đứng trước
      });

    return jobs;
  }
  async getPublicDashboardStats() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
    // việc làm mới trong 24h
    const jobsLast24h = await jobSchema.countDocuments({
      status: "active",
      deadline: { $gte: now },
      createdAt: { $lte: yesterday },
    });
    // Tổng số việc làm đang tuyển
    const totalActiveJobs = await jobSchema.countDocuments({
      status: "active",
      deadline: { $gte: now },
    });
    // Số công ty đang tuyển
    const companiesHiring = await jobSchema.distinct("companyId", {
      status: "active",
      deadline: { $gte: now },
    });
    // Việc làm mới nhất (5 jobs)
    const recentJobs = await jobSchema
      .find({
        status: "active",
        deadline: { $gte: now },
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("companyId", "companyName companyLogo")
      .select("title location deadline salaryMin salaryMax companyId");

    // Nhu cầu tuyển dụng theo ngành (top 5)
    const demandByCategory = await jobSchema.aggregate([
      {
        $match: {
          status: "active",
          deadline: { $gte: now },
        },
      },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "industries",
          localField: "_id",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      {
        $unwind: {
          path: "$categoryInfo",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          name: { $ifNull: ["$categoryInfo.name", "Khác"] },
          value: "$count",
        },
      },
      { $sort: { value: -1 } },
      { $limit: 5 },
    ]);
    // Dữ liệu tăng trưởng 7 ngày gần nhất
    const growthData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000); // láy 7 ngày gần nhất
      const startDay = new Date(date);
      startDay.setHours(0, 0, 0, 0);
      const endDay = new Date(date);
      endDay.setHours(23, 59, 59, 999);
      const count = await jobSchema.countDocuments({
        status: "active",
        createdAt: { $gte: startDay, $lte: endDay },
      });
      growthData.push({
        date: date.toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
        }),
        value: count,
      });
    }
    return {
      stats: {
        jobsLast24h,
        totalActiveJobs,
        companiesHiring: companiesHiring.length,
      },
      recentJobs: recentJobs.map((job) => ({
        _id: job._id,
        title: job.title,
        location: job.location,
        logo: job.companyId?.companyLogo,
        company: job.companyId?.companyName,
        deadline: job.deadline,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
      })),
      demandByCategory,
      growthData,
    };
  }
}
module.exports = new JobService();
