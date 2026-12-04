const announcementBarSchema = require("../models/announcementbar.model");

class AnnouncementBarController {

  async CreateAnnouncementBar(req, res) {
    try {
      const { text, link } = req.body;
      if (!text || !link) {
        return res.status(400).json({ message: "Text and link are required" });
      }
      const announcementBar = await announcementBarSchema.create({
        text,
        link:link || "/",
      });
      await announcementBar.save();
      if (!announcementBar) {
        return res
          .status(400)
          .json({ message: "Failed to create announcement bar" });
      }
      return res.status(201).json({
        message: "Announcement bar created successfully",
        announcementBar,
      });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async GetAnnouncementBar(req, res) {
    try {
      const AnnouncementBar = await announcementBarSchema.find();

      if (!AnnouncementBar) {
        return res.status(404).json({ message: "Announcement bar not found" });
      }
      return res.status(200).json({ announcementBar: AnnouncementBar });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async UpdateAnnouncementBar(req, res) {
    try {
      const { id } = req.params;
      const { text, link } = req.body;
      if (!require("mongoose").isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid announcement bar ID",
        });
      }

      const updateData = {};

      if (text !== undefined) updateData.text = text;
      if (link !== undefined) updateData.link = link;
      const updatedAnnouncementBar =
        await announcementBarSchema.findByIdAndUpdate(
          id,
          { $set: updateData },
          {
            new: true,
            runValidators: true,
          },
        );
      if (!updatedAnnouncementBar) {
        return res.status(404).json({
          success: false,
          message: "Announcement bar not found",
        });
      }
      return res
        .status(200)
        .json({ success: true, announcementBar: updatedAnnouncementBar });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async DeleteAnnouncementBar(req, res) {
    try {
      const { id } = req.params;
      if (!require("mongoose").isValidObjectId(id)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid announcement bar ID" });
      }
      const deletedAnnouncementBar =
        await announcementBarSchema.findByIdAndDelete(id);
      if (!deletedAnnouncementBar) {
        return res
          .status(400)
          .json({
            success: false,
            message: "failed to delete Announcement bar",
          });
      }
      return res
        .status(200)
        .json({
          success: true,
          message: "Announcement bar deleted successfully",
        });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}

module.exports = new AnnouncementBarController();