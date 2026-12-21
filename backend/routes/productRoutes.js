const express = require("express");
const router = express.Router();
const {
  createProduct,
  updateProduct,
  softDeleteProduct,
  allProducts,
  allCategories,
  findProduct,
  filterProducts,
  getSavedProducts,
  saveProduct,
  deleteSavedProducts,
} = require("../controllers/Products");
const { catchAsync } = require("../utils/catchAsync");
const { isAdmin, validateProduct } = require("../middleware/middleware");
const { isLoggedIn } = require("../middleware/auth");
const { upload } = require("../cloudinary");

const newPage = async (req, res) => {
  return res.json({
    message: "This works",
  });
};
router.get("/", catchAsync(allProducts));
router.get("/filter", isLoggedIn, isAdmin, catchAsync(filterProducts));
router.get("/categories", catchAsync(allCategories));
router.get("/shop", catchAsync(allProducts));
router.get("/saved-products", isLoggedIn, catchAsync(getSavedProducts));

router.get("/:slug", catchAsync(findProduct));

router.post(
  "/new",
  isLoggedIn,
  isAdmin,
  upload.array("images", 10),
  validateProduct,
  catchAsync(createProduct),
);
router.post("/:productId/save", isLoggedIn, catchAsync(saveProduct));
router.delete(
  "/:productId/delete",
  isLoggedIn,
  catchAsync(deleteSavedProducts),
);

router.patch(
  "/update/:slug",
  isLoggedIn,
  isAdmin,
  upload.array("images", 10),
  validateProduct,
  catchAsync(updateProduct),
);
router.patch("/delete/:id", isLoggedIn, isAdmin, catchAsync(softDeleteProduct));

module.exports = router;
