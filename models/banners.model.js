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
        "/shop/casual-pret",
        "/shop/formal-wear",
        "/shop/luxury-pret",
        "/shop/printed-collection",
        "/shop/embroidered-collection",
        "/shop/2-piece-suits",
        "/shop/3-piece-suits",
        "/shop/unstitched",
        "/shop/best-sellers",
        "/shop/new-arrivals",
        "/shop/maxis-gowns",
        "/shop/kurtas",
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