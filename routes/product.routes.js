const ProductRouter = require("express").Router();
const ProductController =require("../controller/product.controller");
const authMiddleware = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/isAdmin"); 
const upload = require("../provider/multer");

ProductRouter.post("/create",authMiddleware,isAdmin,upload.array('imgs',6),ProductController.Create);
ProductRouter.get("/get",ProductController.GetAll);
ProductRouter.get("/:id",ProductController.GetById);
ProductRouter.put("/edit/:id",authMiddleware,isAdmin,ProductController.Edit);
ProductRouter.delete("/delete/:id",authMiddleware,isAdmin,ProductController.Delete);

module.exports=ProductRouter;
