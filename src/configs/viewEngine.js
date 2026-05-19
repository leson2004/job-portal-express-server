const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const configViewEngine = (app) => {
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(
    cors({
      origin: process.env.URL_CLIENT,
      credentials: true,
    }),
  );
  app.use(express.static(path.join(__dirname, "../src")));
};
module.exports = configViewEngine;
