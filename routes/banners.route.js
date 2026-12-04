const BannersRouter = require("express").Router();
const Bannercontroller = require("../controller/banners.controller");
const authMiddleware = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/isAdmin");
const upload = require("../provider/multer");

BannersRouter.post(
  "/create",
  authMiddleware,
  isAdmin,
  upload.fields([
    { name: "desktopImage", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  Bannercontroller.Create,
);

BannersRouter.put(
  "/:id",
  authMiddleware,
  isAdmin,
  upload.fields([
    { name: "desktopImage", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  Bannercontroller.Edit,
);

BannersRouter.get("/get", Bannercontroller.GetAll);

BannersRouter.delete("/:id", authMiddleware, isAdmin, Bannercontroller.Delete);

module.exports = BannersRouter;
