import React from "react";
import { createContext, useContext, useState, useEffect } from "react";
import { useNotification } from "./NotificationContext";
import { useNavigate } from "react-router-dom";
import {
  getCart,
  deleteItemCart,
  updateQuantity,
  addCart,
  getLocalCart,
  mergeCart,
} from "../api/carts";
import { useAuth } from "./AuthContext";
import {
  getCartFromLocalStorage,
  addCartToLocalStorage,
  deleteFromLocal,
  setLocalQuantity,
} from "../utils/localFuncs";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { setMessage } = useNotification();
  const [loading, setLoading] = useState(false);

  const [showCart, setShowCart] = useState(false);
  const handleCartOpen = () => setShowCart(true);
  const handleCartClose = () => setShowCart(false);
  const { isLoggedIn, loading: authLoading } = useAuth();

  const [cart, setCart] = useState([]);

  const loadLocalCart = async () => {
    const localArr = getCartFromLocalStorage();
    if (localArr.length === 0) return setCart([]); // skip the API call when empty
    try {
      const res = await getLocalCart(localArr);
      setCart(res.data);
    } catch {
      setCart([]);
    }
  };

  const addToCart = async (id) => {
    if (!isLoggedIn) {
      addCartToLocalStorage(id);
      handleCartOpen();
      await loadLocalCart();
    } else {
      try {
        const res = await addCart(id);
        setCart(res.data.cart.items || []);
        setMessage({
          text: res.data?.message,
          severity: "success",
        });
        handleCartOpen();
      } catch (err) {
        setMessage({
          text: "Failed to add to cart",
          severity: "error",
        });
      }
    }
  };

  const deleteFromCart = async (id) => {
    if (!isLoggedIn) {
      deleteFromLocal(id);
      await loadLocalCart();
      setMessage({
        text: "Deleted from local storage",
        severity: "error",
      });

      return;
    }
    try {
      const res = await deleteItemCart(id);
      setCart((prev) =>
        prev.filter((item) => (item.product._id || item.product) !== id),
      );
      setMessage({
        text: res.data?.message,
        severity: "error",
      });
    } catch (err) {
      setMessage({
        text: "Failed to delete",
        severity: "error",
      });
    }
  };

  const getProductQuantity = (productId) => {
    const item = cart?.find(
      (item) => (item?.product?._id || item?.product) === productId,
    );
    return item ? item.quantity : 0;
  };

  // 2. Increment using `cart` as the single source of truth
  const increment = async (productId) => {
    const currentQty = getProductQuantity(productId);

    // If product isn't in cart yet (e.g., clicking + on ProductDetail), add it
    if (currentQty === 0) {
      return addToCart(productId);
    }

    const nextQty = currentQty + 1;

    if (!isLoggedIn) {
      const item = cart.find(
        (i) => (i.product?._id || i.product) === productId,
      );
      if (item?.product?.stock && nextQty > item.product.stock) {
        setMessage({
          text: `Only ${item.product.stock} in stock`,
          severity: "error",
        });
        return;
      }
      setLocalQuantity(productId, nextQty);
      await loadLocalCart();
      return;
    }
    let snapshot = [];

    setCart((prev) => {
      snapshot = prev;
      return prev.map((item) =>
        (item.product?._id || item.product) === productId
          ? { ...item, quantity: nextQty }
          : item,
      );
    });

    try {
      const res = await updateQuantity(productId, nextQty);
      if (res.data?.updatedCart?.items) {
        setCart(res.data.updatedCart.items.filter((i) => i?.product));
      }
      setMessage({
        text: res.data?.message,
        severity: "success",
      });
    } catch (err) {
      setCart(snapshot);
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  // 3. Decrement using `cart` as the single source of truth
  const decrement = async (productId) => {
    const currentQty = getProductQuantity(productId);
    if (currentQty <= 0) return;

    // If quantity is 1, decrementing removes it from cart
    if (currentQty === 1) {
      return deleteFromCart(productId);
    }

    const nextQty = currentQty - 1;

    if (!isLoggedIn) {
      setLocalQuantity(productId, nextQty);
      await loadLocalCart();
      return;
    }
    let snapshot = [];

    setCart((prev) => {
      snapshot = prev;
      return prev.map((item) =>
        (item.product?._id || item.product) === productId
          ? { ...item, quantity: nextQty }
          : item,
      );
    });

    try {
      const res = await updateQuantity(productId, nextQty);
      if (res.data?.updatedCart?.items) {
        setCart(res.data.updatedCart.items.filter((i) => i?.product));
      }
    } catch (err) {
      setCart(snapshot);
      console.error("Failed to decrement:", err);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    const fetchCart = async () => {
      setLoading(true);
      if (!isLoggedIn) {
        await loadLocalCart();
        setLoading(false);
        return;
      } else {
        try {
          const local = getCartFromLocalStorage();
          const res = local.length ? await mergeCart(local) : await getCart();
          if (local.length) localStorage.removeItem("cart"); // only after success
          setCart(res.data.items ?? []);
        } catch (err) {
          setMessage({
            text: err?.response?.data.message,
            severity: "error",
          });
        } finally {
          setLoading(false);
        }
      }
    };
    fetchCart();
  }, [isLoggedIn, authLoading]);

  //   useEffect(() => {
  //     if (!isLoggedIn) setCart([]);
  //   }, [isLoggedIn]);

  // console.log('this is productItem', productItem)

  return (
    <CartContext.Provider
      value={{
        loading,
        cart,
        deleteFromCart,
        addToCart,
        setCart,
        increment,
        decrement,
        getProductQuantity,
        handleCartOpen,
        handleCartClose,
        showCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
