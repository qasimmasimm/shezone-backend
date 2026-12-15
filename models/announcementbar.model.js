const { mongoose } = require("mongoose");

const announcementBarSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
  },
  link: {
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
    type: String,
    required: true,
    trim: true,
  },
});

module.exports = mongoose.model("AnnouncementBar", announcementBarSchema);
