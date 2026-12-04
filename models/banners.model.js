const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    desktopImage: {
      type: String,
      required: true,
    },
    mobileImage: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      enum: [
        "/shop",
        "/shop/ready-to-wear",
        "/shop/2-piece",
        "/shop/3-piece",
        "/shop/unstitched",
        "/shop/sale",
      ],
      default: "/shop",
      trim: true,
    },
    alt: {
      type: String,
      default: "Fashion Collection",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Banner", bannerSchema);