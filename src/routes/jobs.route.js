const express = require("express");
const router = express.Router();
// const JobController = require("../controllers/jobs.controller");
const { asyncHandler, authUser } = require("../auth/checkAuth");
const JobsController = require("../controllers/jobs.controller");
const jobsController = require("../controllers/jobs.controller");

router.get("/list", asyncHandler(JobsController.getAllJob));
router.get("/dashboard-stats", asyncHandler(jobsController.getDashboardStats));
module.exports = router;
