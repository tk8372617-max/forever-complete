import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CommonContext, productKey, cartLimit } from "./CommonContext";
import "./StorefrontExtras.css";

export const money = (value) => "$" + Number(value).toFixed(2);
export function originalPrice(product) {
  const price = Number(product.originalPrice ?? product.oldPrice);
  return Number.isFinite(price) && price > Number(product.price) ? price : null;
}

export function ProductPhoto({ src, alt, className = "" }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src) {
    return <div className={"ff-image-missing " + className} role="img" aria-label={alt || "Image unavailable"}>Image unavailable</div>;
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} />;
}

export function HeartIcon({ filled = false }) {
  return <span aria-hidden="true" className="ff-heart-icon">{filled ? "♥" : "♡"}</span>;
}

export function WishlistButton({ product }) {
  const { wishlist, toggleWishlist } = useContext(CommonContext);
  const saved = wishlist.includes(productKey(product));
  return (
    <button type="button" className={"ff-save-button" + (saved ? " ff-is-saved" : "")}
      aria-label={(saved ? "Remove from wishlist: " : "Save to wishlist: ") + product.name}
      aria-pressed={saved} onClick={() => toggleWishlist(product)}>
      <HeartIcon filled={saved} />
    </button>
  );
}

export function ProductCard({ data, variant = "home" }) {
  const { cartItems, addToCart, reviews } = useContext(CommonContext);
  const id = productKey(data);
  const qty = cartItems.find(item => productKey(item) === id)?.qty || 0;
  const limit = cartLimit(data);
  const [added, setAdded] = useState(false);
  const oldPrice = originalPrice(data);
  const localReview = reviews.find(review => review.productId === id);
  const discount = oldPrice ? Math.floor((1 - Number(data.price) / oldPrice) * 100) : 0;
  const className = variant === "collection" ? "mainbodycontent" : "conatinersofclothes1";
  return (
    <article className={className + " ff-product-card"}>
      <div className="ff-product-media">
        <Link to={`/product/${id}`} aria-label={data.name}>
          <ProductPhoto src={data.image} alt={data.name} className="ff-product-image" />
        </Link>
        {discount > 0 && <span className="ff-product-sale">-{discount}%</span>}
        <WishlistButton product={data} />
      </div>
      <div className="ff-product-info">
        <Link to={`/product/${id}`} className="ff-product-name">{data.name}</Link>
        <div className="ff-product-prices">
          <strong className={variant === "collection" ? "mainbodyp2" : "conatinersofclothes1p2"}>{money(data.price)}</strong>
          {oldPrice && <del>{money(oldPrice)}</del>}
        </div>
        {localReview && <small className="ff-product-rating">★ {localReview.rating}/5 · Your review</small>}
        <button type="button" className="ff-add-button" disabled={qty >= limit}
          aria-label={`Add to cart: ${data.name}`}
          onClick={() => { addToCart(data); setAdded(true); }}>
          {limit === 0 ? "OUT OF STOCK" : qty >= limit ? "LIMIT REACHED" : added && qty > 0 ? "ADD ANOTHER" : "ADD TO CART"}
        </button>
        {added && qty > 0 && <small className="ff-added" role="status">In cart: {qty}</small>}
      </div>
    </article>
  );
}

export function OfferBanner({ products }) {
  const affordable = products.filter(product => Number(product.price) > 0 && Number(product.price) < 50 && product.stock !== 0);
  const hasBudget = affordable.length > 0;
  const candidates = affordable.filter(product => product.image);
  const ordered = [...candidates].sort((a, b) => {
    const score = product => (product.image.startsWith("/img/") ? 2 : 0) + (product.type === "Topwear" ? 1 : 0);
    return score(b) - score(a);
  });
  const first = ordered[0];
  const second = ordered.find(product => product.image !== first?.image && product.category !== first?.category) ||
    ordered.find(product => product.image !== first?.image);
  const featured = hasBudget ? [first, second].filter(Boolean) : [
    { image: "/img/p_img52.png", name: "Denim style" },
    { image: "/img/p_img5.png", name: "Casual style" },
  ];
  return (
    <section className="ff-offer" aria-label="Featured edit">
      <div className="ff-offer-copy">
        <p>THE EVERYDAY EDIT</p>
        <h2>{hasBudget ? <>STYLES<br />UNDER $50</> : <>DISCOVER<br />YOUR STYLE</>}</h2>
        <Link className="ff-light-button" to={hasBudget ? "/collection?maxPrice=50" : "/collection"}>
          SHOP THE EDIT <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className={"ff-offer-photos" + (featured.length < 2 ? " ff-offer-single" : "")}>
        {featured.map(product => <ProductPhoto key={product.image} src={product.image} alt={product.name} />)}
      </div>
    </section>
  );
}

export function SeasonCollection() {
  return (
    <section className="ff-section ff-season" aria-label="Season collection">
      <div className="ff-section-heading"><h2>THE SEASON <span>EDIT</span></h2></div>
      <div className="ff-season-grid">
        {[{ name: "Men", image: "/img/p_img46.png" }, { name: "Women", image: "/img/p_img34.png" }].map(item => (
          <Link key={item.name} to={`/collection?category=${item.name}`} className="ff-season-card">
            <img src={item.image} alt="" loading="lazy" />
            <div>
              <h3>{item.name === "Men" ? "THE MEN'S EDIT" : "THE WOMEN'S EDIT"}</h3>
              <span>Explore collection →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ReviewSection() {
  const { reviews } = useContext(CommonContext);
  return (
    <section className="ff-section ff-reviews" aria-labelledby="ff-review-heading">
      <div className="ff-section-heading">
        <h2 id="ff-review-heading">YOUR <span>PRODUCT REVIEWS</span></h2>
        <p>Reviews saved on this device only.</p>
      </div>
      {reviews.length ? (
        <div className="ff-review-grid">
          {reviews.slice(0, 6).map(review => (
            <article key={review.productId} className="ff-review">
              <p className="ff-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
              <Link to={`/product/${review.productId}`}>{review.productName}</Link>
              <p>{review.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="ff-review-empty">
          <p>No reviews saved yet. Open a product to write your first review.</p>
          <Link to="/collection">Browse products →</Link>
        </div>
      )}
    </section>
  );
}
