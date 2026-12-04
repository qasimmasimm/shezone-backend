const Product = require("../models/products.model");
const sharp = require("sharp");
const fs = require("fs/promises");

class ProductController {
  async Create(req, res) {
    try {
      const { name, price, description, Category, discountPercentage,stock } =
        req.body;

      const files = req.files || [];
      if (files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one image",
        });
      }

      if (files.length > 6) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 6 images",
        });
      }
      let parsedSizes;
      try {
        parsedSizes = Array.isArray(req.body.sizes)
          ? req.body.sizes
          : JSON.parse(req.body.sizes);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid sizes format",
        });
      }
      const allowedSizes = ["S", "M", "L", "XL"];

      if (!Array.isArray(parsedSizes) || parsedSizes.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one size",
        });
      }
      parsedSizes = parsedSizes.map((size) =>
        String(size).trim().toUpperCase(),
      );
      if (!parsedSizes.every((size) => allowedSizes.includes(size))) {
        return res.status(400).json({
          success: false,
          message: "Invalid product sizes",
        });
      }
      parsedSizes = [...new Set(parsedSizes)];
      const discount = Number(discountPercentage);
      if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
        return res.status(400).json({
          success: false,
          message: "Discount must be between 0 and 100",
        });
      }
      for (const file of files) {
        if (file.size > 1 * 1024 * 1024) {
          return res.status(400).json({
            success: false,
            message: `${file.originalname} exceeds the 1 MB limit`,
          });
        }

        try {
          const metadata = await sharp(file.path, {
            limitInputPixels: 25_000_000,
          }).metadata();

          const allowedFormats = ["jpeg", "png", "webp"];

          if (!allowedFormats.includes(metadata.format)) {
            return res.status(400).json({
              success: false,
              message: `${file.originalname} is not a valid JPG, PNG, or WEBP image`,
            });
          }

          if (
            !metadata.width ||
            !metadata.height ||
            metadata.width < 100 ||
            metadata.height < 100
          ) {
            return res.status(400).json({
              success: false,
              message: `${file.originalname} has invalid or too-small dimensions`,
            });
          }

          await sharp(file.path, {
            limitInputPixels: 25_000_000,
          })
            .rotate()
            .toBuffer();
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: `${file.originalname} is corrupted or is not a valid image`,
          });
        }
      }

      const images = files.map((file) => file.path);

      const product = new Product({
        name,
        price,
        description,
        sizes: parsedSizes,
        Category,
        images,
        stock: stock || 1,
        discountPercentage: discount,
      });

      await product.save();
      await product.populate("Category");

      return res.status(201).json({
        success: true,
        message: "Product created successfully",
        product,
      });
    } catch (error) {
      console.error("Create product error:", error);

      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Something went wrong while creating the product",
      });
    }
  }

  async GetAll(req, res) {
    try {
      const { page = 1, limit = 12, search, Category } = req.query;

      const filter = {};

      if (Category) {
        filter.Category = Category;
      }

      if (search) {
        filter.name = { $regex: search, $options: "i" };
      }

      const total = await Product.countDocuments(filter);

      const products = await Product.find(filter)
        .populate("Category")
        .sort({ createdAt: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));

      return res.status(200).json({
        message: "Successful",
        products,
        total,
        totalPages: Math.ceil(total / Number(limit)),
        hasMore: Number(page) * Number(limit) < total,
      });
    } catch (error) {
      console.log(error.message);

      return res.status(500).json({
        message: "Failed to get products",
      });
    }
  }

  async GetById(req, res) {
    try {
      const { id } = req.params;
      if (!require("mongoose").isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }
      const foundproduct = await Product.findById(id).populate("Category");
      if (!foundproduct) {
        return res.status(400).json({ message: "failed to get product" });
      }

      return res.status(200).json(foundproduct);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  async Edit(req, res) {
    try {
      const { id } = req.params;

      const {
        name,
        price,
        description,
        sizes,
        Category,
        discountPercentage = 0,
        stock = 1,
      } = req.body;
      if (!require("mongoose").isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      const updateData = {};

      if (name !== undefined) updateData.name = name;
      if (price !== undefined) updateData.price = price;
      if (description !== undefined) updateData.description = description;
      if (sizes !== undefined) updateData.sizes = sizes;
      if (Category !== undefined) updateData.Category = Category;
      if (stock !== undefined) updateData.stock = stock;

      if (discountPercentage !== undefined) {
        const discount = Number(discountPercentage);

        if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
          return res.status(400).json({
            success: false,
            message: "Discount must be between 0 and 100",
          });
        }

        updateData.discountPercentage = discount;
      }

      const updatedProduct = await Product.findByIdAndUpdate(
        id,
        { $set: updateData },
        {
          new: true,
          runValidators: true,
        },
      ).populate("Category");

      if (!updatedProduct) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Product updated successfully",
        product: updatedProduct,
      });
    } catch (error) {
      console.error("Edit product error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async Delete(req, res) {
    try {
      const { id } = req.params;

      if (!require("mongoose").isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      await product.deleteOne();

      return res.status(200).json({
        success: true,
        message: "Product deleted successfully",
      });
    } catch (error) {
      console.error("Delete product error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to delete product",
      });
    }
  }
}

module.exports = new ProductController();