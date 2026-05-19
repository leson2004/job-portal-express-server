const express = require("express");
const app = express();
require("dotenv").config();
const connectDB = require("./configs/connectDB");
const configViewEngine = require("./configs/viewEngine");
const routes = require("./routes/index.route");

const port = process.env.PORT || 3000;
connectDB();
configViewEngine(app);
// app.get("/", (req, res) => {
//   res.send("Hello World!");
// });
routes(app);
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  // LOG ERROR
  console.error("========== ERROR ==========");
  console.error("Time:", new Date().toISOString());
  console.error("Method:", req.method);
  console.error("URL:", req.originalUrl);
  console.error("Message:", err.message);
  console.error("Stack:", err.stack);
  console.error("===========================");

  res.status(statusCode).json({
    success: false,
    message: err.message || "Lỗi server",
    statusCode: statusCode,
  });
});
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
