const Product = require("../models/Product");
const { deleteFromCloudinary, uploadToCloudinary } = require("../cloudinary");

const { SORTS, escapeRegex } = require("../utils/productFilters");
const { getCloudinaryPublicId } = require("../utils/getCloudinaryPublicId");
const User = require("../models/User");

module.exports.allProducts = async (req, res) => {
  const parsed = Number(req.query.limit);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parsed || 6, 1), 50);
  const skip = (page - 1) * limit;

  const { q, category, minPrice, maxPrice, inStock } = req.query;
  const sort = SORTS[req.query.sort] || SORTS["-createdAt"];

  const filter = { isActive: true };
  if (q) filter.name = { $regex: escapeRegex(String(q)), $options: "i" };
  if (category) filter.category = String(category);
  if (inStock === "true") filter.stock = { $gt: 0 };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ ...sort, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  if (!products) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json({
    products,
    total,
    totalPages: Math.ceil(total / limit),
    pagination: { hasMore: skip + products.length < total },
  });
};

module.exports.filterProducts = async (req, res) => {
  const { q, category, page = 1, limit = 6, status } = req.query;

  // const filter = {};
  const filter = { isActive: true };
  const sort = SORTS[req.query.sort] || SORTS["-createdAt"];
  // ... your existing q / category filters

  if (q) filter.name = { $regex: escapeRegex(String(q)), $options: "i" };
  if (category) {
    filter.category = String(category);
  }

  if (status === "in_stock") {
    filter.stock = { $gte: 10 };
  } else if (status === "low_stock") {
    filter.stock = { $gt: 0, $lt: 10 };
  } else if (status === "out_of_stock") {
    filter.stock = 0;
  } else if (status === "inactive_products") {
    filter.isActive = false;
  }

  const totalProducts = await Product.countDocuments(filter);
  const totalPages = Math.ceil(totalProducts / Number(limit));

  const products = await Product.find(filter)
    .sort({ ...sort, _id: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  if (!products) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json({ products, totalPages, totalProducts });
};

module.exports.findProduct = async (req, res) => {
  try {
    const { slug } = req.params;

    // 1. Fetch the main product first
    const product = await Product.findOne({ slug, isActive: true }).lean();

    // 2. Return 404 immediately if it doesn't exist
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 3. Fetch related products using the product's category, excluding the current product
    const productsYouMayLike = await Product.find({
      category: product.category,
      _id: { $ne: product._id }, // Exclude current product
      isActive: true, // Only show active products
    })
      .select("name slug price images stock")
      .limit(5)
      .lean();

    res.json({ product, productsYouMayLike });
  } catch (error) {
    console.error("Error in findProduct:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports.allCategories = async (req, res) => {
  const categories = await Product.distinct("category", { isActive: true });
  // console.log('this is categories', categories)
  res.json(categories.sort());
};

module.exports.createProduct = async (req, res) => {
  const { name, slug, category, price, description, stock, isActive } =
    req.body;

  if (price !== undefined && price < 0) {
    return res.status(400).json({
      message: "Price must be greater than zero",
    });
  }
  if (stock < 0) {
    return res.status(400).json({
      message: "Stock must be greater than zero",
    });
  }
  const product = new Product({
    name: name.trim(),
    slug: slug.trim(),
    category: category.trim(),
    price,
    description: description.trim(),
    stock,
    isActive,
  });

  if (req.files && req.files.length > 0) {
    const imageUrls = await Promise.all(
      req.files.map(async (file) => {
        const result = await uploadToCloudinary(file.buffer);
        return result.secure_url;
      }),
    );

    product.images = imageUrls;
  }
  await product.save();
  console.log("this is the new product", product);
  res.json({
    messsage: "Product added successfully",
    product,
  });
};

module.exports.updateProduct = async (req, res) => {
  const { slug } = req.params;
  const {
    name,
    slug: newSlug,
    category,
    price,
    description,
    stock,
    isActive,
  } = req.body;

  if (!Number.isFinite(Number(price)) || Number(price) < 0) {
    return res.status(400).json({
      message: "Price must be greater than zero",
    });
  }
  if (stock < 0) {
    return res.status(400).json({
      message: "Stock must be greater than zero",
    });
  }

  const product = await Product.findOne({ slug });
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const rawExisting = req.body.existingImages;
  const keptImages = Array.isArray(rawExisting)
    ? rawExisting
    : rawExisting
      ? [rawExisting]
      : [];

  // 1. Delete removed images from Cloudinary
  const removedImages = product.images.filter(
    (url) => !keptImages.includes(url),
  );
  await Promise.all(removedImages.map((url) => deleteFromCloudinary(url)));

  // 2. Upload newly added memory-buffer files to Cloudinary
  const uploadedResults = await Promise.all(
    (req.files || []).map((file) =>
      uploadToCloudinary(file.buffer, file.mimetype),
    ),
  );
  const newImageUrls = uploadedResults.map((result) => result.secure_url);

  // 3. Update fields & save once
  if (name !== undefined) product.name = name;
  if (newSlug !== undefined) product.slug = newSlug;
  if (category !== undefined) product.category = category;
  if (price !== undefined) product.price = Number(price);
  if (description !== undefined) product.description = description;
  if (stock !== undefined) product.stock = Number(stock);
  if (isActive !== undefined)
    product.isActive = isActive === "true" || isActive === true;

  product.images = [...keptImages, ...newImageUrls];

  await product.save();

  res.json({
    message: "Product updated successfully",
    product,
  });
};

module.exports.softDeleteProduct = async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) {
    return res.status(404).json({
      message: "Product does not exist",
    });
  }
  product.isActive = !product.isActive;
  await product.save();
  console.log(product);
  res.json({
    message: "Product temporary deleted",
    product,
  });
};

module.exports.saveProduct = async (req, res) => {
  const { productId } = req.params;
  const user = await User.findById(req.user.userId);
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }
  const product = await Product.exists({ _id: productId });
  if (!product) {
    return res.status(404).json({
      message: "Product doesnt exist",
    });
  }

  const isSaved = user.saved.some((id) => id.toString() === productId);

  // 4. Atomically add or remove the ID
  const updateOperation = isSaved
    ? { $pull: { saved: productId } }
    : { $addToSet: { saved: productId } };

  const updatedUser = await User.findByIdAndUpdate(
    req.user.userId,
    updateOperation,
    {
      returnDocument: "after",
    },
  ).select("-password");

  res.json({
    message: isSaved ? "Removed from saved items" : "You saved this product",
    // isSaved: !isSaved, // Handy boolean for the frontend UI to update immediately
    user: updatedUser,
  });
};

module.exports.getSavedProducts = async (req, res) => {
  const user = await User.findById(req.user.userId).populate("saved");
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }
  const savedProducts = user.saved;

  res.json({
    savedProducts,
    message: "Here are your saved products",
  });
};

module.exports.deleteSavedProducts = async (req, res) => {
  const { productId } = req.params;
  const [updateUser, product] = await Promise.all([
    User.findByIdAndUpdate(
      req.user.userId,
      { $pull: { saved: productId } },
      { returnDocument: "after" },
    ),
    Product.findById(productId).select("name").lean(),
  ]);
  if (!updateUser) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const itemName = product?.name || "item";
  // console.log("this is updated user", updateUser);
  console.log("you removed save item");
  res.status(200).json({
    message: `Deleted ${itemName} from saved items`,
    saveditems: updateUser.saved,
  });
};
