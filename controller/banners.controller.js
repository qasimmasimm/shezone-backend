
const Banner = require("../models/banners.model");
const sharp = require("sharp");
const fs = require("fs/promises");

const removeImage = async (image) => {
  if (!image) return;

  try {
    await fs.unlink(image);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Image deletion error:", error);
    }
  }
};

const removeImages = async (images = []) => {
  await Promise.all(
    images.filter(Boolean).map(removeImage)
  );
};

const validateImage = async (file) => {
  if (file.size > 1 * 1024 * 1024) {
    throw new Error(`${file.originalname} exceeds the 1 MB limit`);
  }

  const metadata = await sharp(file.path, {
    limitInputPixels: 25_000_000,
  }).metadata();

  const allowedFormats = ["jpeg", "png", "webp"];

  if (!allowedFormats.includes(metadata.format)) {
    throw new Error(
      `${file.originalname} must be JPG, PNG, or WEBP`
    );
  }

  if (
    !metadata.width ||
    !metadata.height ||
    metadata.width < 100 ||
    metadata.height < 100
  ) {
    throw new Error(
      `${file.originalname} must be at least 100x100 pixels`
    );
  }

  await sharp(file.path, {
    limitInputPixels: 25_000_000,
  })
    .rotate()
    .toBuffer();
};

class BannerController {

  // CREATE BANNER
  async Create(req, res) {
    const desktopImage = req.files?.desktopImage?.[0];
    const mobileImage = req.files?.mobileImage?.[0];

    const uploadedImages = [
      desktopImage?.path,
      mobileImage?.path,
    ];

    try {
      if (!desktopImage || !mobileImage) {
        await removeImages(uploadedImages);

        return res.status(400).json({
          success: false,
          message: "Both desktop and mobile images are required",
        });
      }

      await validateImage(desktopImage);
      await validateImage(mobileImage);

      const { link, alt } = req.body;

      const banner = await Banner.create({
        desktopImage: desktopImage.path,
        mobileImage: mobileImage.path,
        link: link || "/shop",
        alt: alt || "Fashion Collection",
      });

      return res.status(201).json({
        success: true,
        message: "Banner created successfully",
        banner,
      });

    } catch (error) {
      await removeImages(uploadedImages);

      console.error("Create banner error:", error);

      return res.status(
        error.name === "ValidationError" ||
        error.message.includes("exceeds") ||
        error.message.includes("WEBP") ||
        error.message.includes("pixels")
          ? 400
          : 500
      ).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET ALL BANNERS
  async GetAll(req, res) {
    try {
      const banners = await Banner.find().sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        banners,
      });

    } catch (error) {
      console.error("Get banners error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch banners",
      });
    }
  }

  // GET SINGLE BANNER
  async Get(req, res) {
    try {
      const { id } = req.params;

      const banner = await Banner.findById(id);

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      return res.status(200).json({
        success: true,
        banner,
      });

    } catch (error) {
      console.error("Get banner error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch banner",
      });
    }
  }

  // UPDATE BANNER
  async Edit(req, res) {
    const desktopImage = req.files?.desktopImage?.[0];
    const mobileImage = req.files?.mobileImage?.[0];

    const uploadedImages = [
      desktopImage?.path,
      mobileImage?.path,
    ];

    try {
      const { id } = req.params;
      const { link, alt } = req.body;

      const banner = await Banner.findById(id);

      if (!banner) {
        await removeImages(uploadedImages);

        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      // Validate newly uploaded images
      if (desktopImage) {
        await validateImage(desktopImage);
      }

      if (mobileImage) {
        await validateImage(mobileImage);
      }

      // Save old image paths
      const oldImages = [];

      // Replace desktop image if uploaded
      if (desktopImage) {
        oldImages.push(banner.desktopImage);
        banner.desktopImage = desktopImage.path;
      }

      // Replace mobile image if uploaded
      if (mobileImage) {
        oldImages.push(banner.mobileImage);
        banner.mobileImage = mobileImage.path;
      }

      // Update text fields
      if (link !== undefined) {
        banner.link = link;
      }

      if (alt !== undefined) {
        banner.alt = alt;
      }

      await banner.save();

      // Remove old images after successful update
      await removeImages(oldImages);

      return res.status(200).json({
        success: true,
        message: "Banner updated successfully",
        banner,
      });

    } catch (error) {
      await removeImages(uploadedImages);

      console.error("Update banner error:", error);

      return res.status(
        error.name === "ValidationError" ||
        error.message.includes("exceeds") ||
        error.message.includes("WEBP") ||
        error.message.includes("pixels")
          ? 400
          : 500
      ).json({
        success: false,
        message: error.message,
      });
    }
  }

  // DELETE BANNER
  async Delete(req, res) {
    try {
      const { id } = req.params;

      const banner = await Banner.findById(id);

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      await Banner.findByIdAndDelete(id);

      await removeImages([
        banner.desktopImage,
        banner.mobileImage,
      ]);

      return res.status(200).json({
        success: true,
        message: "Banner deleted successfully",
      });

    } catch (error) {
      console.error("Delete banner error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to delete banner",
      });
    }
  }
}

module.exports = new BannerController();
