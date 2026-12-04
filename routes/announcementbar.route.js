const AnnouncementBarRouter = require("express").Router();
const AnnouncementBarController = require("../controller/announcementbar.controller");
const authMiddleware = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/isAdmin");

AnnouncementBarRouter.post(
  "/create",
  authMiddleware,
  isAdmin,
  AnnouncementBarController.CreateAnnouncementBar,
);
AnnouncementBarRouter.get("/get", AnnouncementBarController.GetAnnouncementBar);
AnnouncementBarRouter.put(
  "/:id",
  authMiddleware,
  isAdmin,
  AnnouncementBarController.UpdateAnnouncementBar,
);
AnnouncementBarRouter.delete(
  "/:id",
  authMiddleware,
  isAdmin,
  AnnouncementBarController.DeleteAnnouncementBar,
);

module.exports = AnnouncementBarRouter;
