const { mongoose } = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be greater than 0"],
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },

    sizes: {
      type: [String],
      enum: ["S", "M", "L", "XL"],
      default: ["S", "M", "L", "XL"],
      required: true,
    },

    images: {
      type: [String],
      required: true,
    },

    Category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    discountPercentage: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be less than 0%"],
      max: [100, "Discount cannot exceed 100%"],
    },
    
    stock: {
      type: Number,
      required: [true, "Stock is required"],
      default: 1,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
