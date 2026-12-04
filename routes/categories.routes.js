const CategoryRouter = require('express').Router();
const CategoryController = require('../controller/category.controller');
const authMiddleware = require('../middleware/authMiddleware');
const isAdmin=require('../middleware/isAdmin');

CategoryRouter.post('/create', authMiddleware, isAdmin, CategoryController.CreateCategory)
CategoryRouter.get('/all',CategoryController.GetAllCategories)
CategoryRouter.get('/:id',CategoryController.GetCategoryById)
module.exports=CategoryRouter;