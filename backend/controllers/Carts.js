const Cart = require("../models/Cart");
const Product = require("../models/Product");

const mongoose = require("mongoose");

const MAX_LOCAL_ITEMS = 50;
const PRODUCT_FIELDS = "name slug price images stock isActive category";

const cleanLocalItems = (body) => {
  const raw = Array.isArray(body?.items) ? body.items : [];
  return raw
    .slice(0, MAX_LOCAL_ITEMS)
    .filter(
      (i) =>
        mongoose.Types.ObjectId.isValid(i?.productId) &&
        Number.isInteger(i?.quantity) &&
        i.quantity >= 1,
    );
};
module.exports.addTocart = async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  // const { price = product.price, quantity = 1 } = req.body;
  const quantity = 1;
  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  if (product.stock <= 0) {
    return res.status(409).json({
      message: "Product out of stock",
    });
  }
  if (!product.isActive) {
    return res.status(409).json({
      message: "Product not currently available",
    });
  }

  let cart = await Cart.findOne({ user: req.user.userId });
  if (!cart) {
    cart = new Cart({
      user: req.user.userId,
      items: [
        {
          product: productId,
          quantity,
        },
      ],
    });
  } else {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    const currentQty = existingItem?.quantity || 0;

    if (currentQty + quantity > product.stock) {
      return res.status(409).json({
        message:
          product.stock === 0
            ? "Product out of stock"
            : `Only ${product.stock} in stock, you already have ${currentQty} in your cart`,
      });
    }
    if (existingItem) {
      existingItem.quantity = currentQty + quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
  }

  await cart.save();
  await cart.populate("items.product", "name slug price images stock isActive");
  res.json({
    message: "Item added to card",
    cart,
  });
};

module.exports.updateQuantity = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  const quantityNum = Number(quantity);

  if (!Number.isInteger(quantityNum) || quantityNum < 1) {
    return res
      .status(400)
      .json({ message: "Quantity must be a whole number of at least 1" });
  }

  if (quantityNum > product.stock) {
    return res.status(400).json({
      message: `Quantity higher than stock, Only ${product.stock} left`,
    });
  }
  const updatedCart = await Cart.findOneAndUpdate(
    { user: req.user.userId, "items.product": productId },
    { $set: { "items.$.quantity": quantityNum } },
    { returnDocument: "after" },
  ).populate("items.product", "name slug price images stock isActive");
  if (!updatedCart) {
    return res.status(404).json({
      message: "Item not found",
    });
  }
  res.json({
    message: "Quantity updated",
    updatedCart,
  });
};

module.exports.deleteFromCart = async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOneAndUpdate(
    { user: req.user.userId },
    { $pull: { items: { product: productId } } },
    { returnDocument: true },
  );

  if (!cart) {
    return res.status(404).json({
      message: "Item not found",
    });
  }
  res.json({
    message: "Item removed this cart",
    cart,
  });
};

module.exports.userCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.userId }).populate(
    "items.product",
  );
  // if (!cart) {
  //     return res.status(404).json({
  //         message: 'Your cart is currently empty'
  //     })
  // }
  // console.log(cart.items)
  res.json(cart);
};

module.exports.localCart = async (req, res) => {
  const items = cleanLocalItems(req.body);
  if (items.length === 0) return res.json([]);

  const products = await Product.find({
    _id: { $in: items.map((i) => i.productId) },
    isActive: true,
  }).select(PRODUCT_FIELDS);
  if (!products) {
    return res.status(404).json({
      message: "No Products founds",
    });
  }
  const hydratedCart = products.map((prod) => {
    const matchingItem = items.find(
      (item) => item.productId === prod._id.toString(),
    );
    return {
      product: prod,
      quantity: matchingItem ? matchingItem.quantity : 1,
    };
  });

  res.json(hydratedCart);
};

module.exports.mergeCart = async (req, res) => {
  const items = cleanLocalItems(req.body);
  let cart = await Cart.findOne({ user: req.user.userId });
  if (!cart) cart = new Cart({ user: req.user.userId, items: [] });

  const products = await Product.find({
    _id: { $in: items.map((i) => i.productId) },
    isActive: true,
  });
  //   if (products.length === 0) {
  //     return res.status(404).json({
  //       message: "No Products founds",
  //     });
  //   }

  for (const p of products) {
    const wanted = items.find((i) => i.productId === p._id.toString()).quantity;
    const existing = cart.items.find(
      (c) => c.product.toString() === p._id.toString(),
    );
    const qty = Math.min((existing?.quantity || 0) + wanted, p.stock);
    if (qty < 1) continue;
    if (existing) existing.quantity = qty;
    else
      cart.items.push({
        product: p._id,
        quantity: qty,
      });
  }
  await cart.save();
  await cart.populate("items.product", PRODUCT_FIELDS);
  res.json(cart);
};
