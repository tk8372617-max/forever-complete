import React, { createContext, useEffect, useState } from "react";

export const CommonContext = createContext();
export const productKey = (product) => String(product.id ?? product._id);
export const cartLimit = (product) =>
  Number.isInteger(product.stock) ? Math.max(0, Math.min(product.stock, 50)) : 50;

function readSaved(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState(() => readSaved("forever.wishlist").filter(id => typeof id === "string"));
  const [reviews, setReviews] = useState(() => readSaved("forever.reviews").filter(
    item => item && typeof item.productId === "string" && typeof item.comment === "string" &&
      typeof item.productName === "string" && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5
  ));

  useEffect(() => {
    try { localStorage.setItem("forever.wishlist", JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);
  useEffect(() => {
    try { localStorage.setItem("forever.reviews", JSON.stringify(reviews)); } catch {}
  }, [reviews]);

  const addToCart = (product, quantity = 1) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    setCartItems(previous => {
      const id = productKey(product);
      const existing = previous.find(item => productKey(item) === id);
      const qty = Math.min((existing?.qty || 0) + quantity, cartLimit(product));
      if (qty <= 0) return previous;
      return existing
        ? previous.map(item => productKey(item) === id ? { ...product, id: product.id ?? product._id, qty } : item)
        : [...previous, { ...product, id: product.id ?? product._id, qty }];
    });
  };

  const removeToCart = (product) => {
    setCartItems(previous => previous
      .map(item => productKey(item) === productKey(product) ? { ...item, qty: item.qty - 1 } : item)
      .filter(item => item.qty > 0));
  };

  const toggleWishlist = (product) => {
    const id = productKey(product);
    setWishlist(previous => previous.includes(id)
      ? previous.filter(item => item !== id)
      : [...previous, id]);
  };

  const saveReview = (product, rating, comment) => {
    const text = String(comment).trim().slice(0, 500);
    if (!text || !Number.isInteger(rating) || rating < 1 || rating > 5) return;
    const review = { productId: productKey(product), productName: product.name, rating, comment: text };
    setReviews(previous => [review, ...previous.filter(item => item.productId !== review.productId)].slice(0, 100));
  };

  const deleteReview = (product) => {
    setReviews(previous => previous.filter(item => item.productId !== productKey(product)));
  };

  return (
    <CommonContext.Provider value={{
      cartItems, addToCart, removeToCart, clearCart: () => setCartItems([]),
      wishlist, toggleWishlist, reviews, saveReview, deleteReview,
    }}>
      {children}
    </CommonContext.Provider>
  );
}
