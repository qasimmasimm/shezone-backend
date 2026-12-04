const Category = require("../models/category.model");

class CategoryController {
  async CreateCategory(req, res) {
    try {
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Category name is required" });
      }
      const category = new Category({ name });
      await category.save();
      return res
        .status(201)
        .json({ message: "Category created successfully", category });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  async GetAllCategories(req, res) {
    try {
      const Categories = await Category.find();
      if (!Categories || Categories.length === 0) {
        return res.status(404).json({ message: "No categories found" });
      }
      return res.status(200).json({
        message: "Categories retrieved successfully",
        categories: Categories,
      });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  async GetCategoryById(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ message: "Category id is required" });
      }
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      return res
        .status(200)
        .json({ message: "Category retrieved successfully", category });
    } catch (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}

module.exports = new CategoryController();