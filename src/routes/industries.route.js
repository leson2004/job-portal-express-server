const express = require("express");
const router = express.Router();
// const JobController = require("../controllers/jobs.controller");
const { asyncHandler, authUser } = require("../auth/checkAuth");
const industriesController = require("../controllers/industries.controller");

router.get("/list", asyncHandler(industriesController.getAllCategory));
module.exports = router;
