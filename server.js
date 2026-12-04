require("dotenv").config();
const express = require("express");
const ConnectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const path = require("path");
const cors = require("cors");

const router = require("./routes/auth.routes");
const CategoryRouter = require("./routes/categories.routes");
const AnnouncementBarRouter = require("./routes/announcementbar.route");
const BannersRouter = require("./routes/banners.route");
const ProductRouter = require("./routes/product.routes");

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL.split(",").map((url) => url.trim()),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/upload", express.static(path.join(__dirname, "upload")));

app.use("/api/v1/auth", router);
app.use("/api/v1/category", CategoryRouter);
app.use("/api/v1/announcementbar", AnnouncementBarRouter);
app.use("/api/v1/banners", BannersRouter);
app.use("/api/v1/product", ProductRouter);

app.get("/health", (req, res) => {
  return res.status(200).json({
    status: "ok running",
    message: "Backend is running",
  });
});
app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

const PORT = process.env.PORT || 8080;
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    try {
      ConnectDB();
      console.log(`Server is running on port ${PORT}`);
    } catch (err) {
      console.error(err.message);
      throw new Error("Error in connecting to the server");
    }
  });
}

module.exports = app;
