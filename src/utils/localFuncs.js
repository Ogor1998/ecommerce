export const getCartFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem("cart");
    console.log("this is saved items", saved);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const addCartToLocalStorage = (id) => {
  const existingCart = getCartFromLocalStorage();

  const itemIndex = existingCart.findIndex((item) => item.productId === id);
  if (itemIndex > -1) {
    // 3a. Increment quantity if it exists
    existingCart[itemIndex].quantity += 1;
  } else {
    // 3b. Add new item if it doesn't exist
    existingCart.push({ productId: id, quantity: 1 });
  }
  localStorage.setItem("cart", JSON.stringify(existingCart));
};

export const deleteFromLocal = (id) => {
  const saved = JSON.parse(localStorage.getItem("cart"));
  const updated = saved.filter((item) => item.productId !== id);
  localStorage.setItem("cart", JSON.stringify(updated));
  return updated;
};

//   console.log("this is cart saved", localStorage.getItem("cart"));

export const setLocalQuantity = (id, qty) => {
  const local = getCartFromLocalStorage();
  const item = local.find((i) => i.productId === id);
  if (item) item.quantity = qty;
  else local.push({ productId: id, quantity: qty });
  localStorage.setItem("cart", JSON.stringify(local));
};
