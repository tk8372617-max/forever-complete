import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CommonContext, productKey } from "../Components/CommonContext";
import { ProductCard } from "../Components/StorefrontExtras";
import { loadProducts } from "../api";

export default function Wishlist() {
  const { wishlist } = useContext(CommonContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    loadProducts()
      .then(data => { if (active) setProducts(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const savedProducts = products.filter(product => wishlist.includes(productKey(product)));
  return (
    <main className="ff-section ff-wishlist-page">
      <div className="ff-section-heading">
        <h1>YOUR <span>WISHLIST</span></h1>
        <p>Saved on this device.</p>
      </div>
      {loading ? <p role="status">Loading wishlist...</p> : error ? <p role="alert">Unable to load products.</p> : savedProducts.length ? (
        <div className="ff-wishlist-grid">
          {savedProducts.map(product => <ProductCard key={productKey(product)} data={product} />)}
        </div>
      ) : (
        <div className="ff-review-empty">
          <p>Your wishlist has no available products.</p>
          <Link to="/collection">Find your favourites →</Link>
        </div>
      )}
    </main>
  );
}

