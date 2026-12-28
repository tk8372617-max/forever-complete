import React, { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  CommonContext,
  productKey,
  cartLimit
} from "./CommonContext";

import "./StorefrontExtras.css";
import "./ReviewGallery.css";
import { loadProducts } from "../api";


// ================= Price Functions =================

export const money = (value) => {
  return "$" + Number(value).toFixed(2);
};

export function originalPrice(product) {

  const price = Number(
    product.originalPrice ?? product.oldPrice
  );

  return Number.isFinite(price) &&
    price > Number(product.price)
    ? price
    : null;
}


// ================= Product Image =================

export function ProductPhoto({
  src,
  alt,
  className = ""
}) {

  const [failed, setFailed] = useState("");

  if (!src || failed === src) {
    return (
      <div
        className={"ff-image-missing " + className}
        role="img"
        aria-label={alt || "Image unavailable"}
      >
        Image unavailable
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(src)}
    />
  );
}


// ================= Heart Icon =================

export function HeartIcon({ filled = false }) {

  return (
    <span
      aria-hidden="true"
      className="ff-heart-icon"
    >
      {filled ? "♥" : "♡"}
    </span>
  );

}


// ================= Wishlist Button =================

export function WishlistButton({ product }) {

  const { wishlist, toggleWishlist } =
    useContext(CommonContext);

  const saved = wishlist.includes(productKey(product));

  return (

    <button
      type="button"
      className={
        "ff-save-button" +
        (saved ? " ff-is-saved" : "")
      }
      aria-label={
        (saved
          ? "Remove from wishlist: "
          : "Save to wishlist: ") + product.name
      }
      aria-pressed={saved}
      onClick={() => toggleWishlist(product)}
    >

      <HeartIcon filled={saved} />

    </button>

  );

}


// ================= Product Card =================

export function ProductCard({
  data,
  variant = "home"
}) {

  const { cartItems, addToCart, reviews } =
    useContext(CommonContext);

  const id = productKey(data);

  const qty =
    cartItems.find(
      (item) => productKey(item) === id
    )?.qty || 0;

  const limit = cartLimit(data);

  const [added, setAdded] = useState(false);

  const oldPrice = originalPrice(data);

  const localReview = reviews.find(
    (review) => review.productId === id
  );

  const discount = oldPrice
    ? Math.floor(
        (1 - Number(data.price) / oldPrice) * 100
      )
    : 0;

  const className =
    variant === "collection"
      ? "mainbodycontent"
      : "conatinersofclothes1";


  return (

    <article className={className + " ff-product-card"}>

      {/* Product Image */}

      <div className="ff-product-media">

        <Link
          to={`/product/${id}`}
          aria-label={data.name}
        >

          <ProductPhoto
            src={data.image}
            alt={data.name}
            className="ff-product-image"
          />

        </Link>

        {discount > 0 && (

          <span className="ff-product-sale">
            -{discount}%
          </span>

        )}

        <WishlistButton product={data} />

      </div>


      {/* Product Information */}

      <div className="ff-product-info">

        <Link
          to={`/product/${id}`}
          className="ff-product-name"
        >
          {data.name}
        </Link>

        <div className="ff-product-prices">

          <strong
            className={
              variant === "collection"
                ? "mainbodyp2"
                : "conatinersofclothes1p2"
            }
          >
            {money(data.price)}
          </strong>

          {oldPrice && (
            <del>{money(oldPrice)}</del>
          )}

        </div>

        {localReview && (

          <small className="ff-product-rating">
            ★ {localReview.rating}/5 · Your review
          </small>

        )}


        {/* Add To Cart */}

        <button
          type="button"
          className="ff-add-button"
          disabled={qty >= limit}
          aria-label={`Add to cart: ${data.name}`}
          onClick={() => {
            addToCart(data);
            setAdded(true);
          }}
        >

          {limit === 0
            ? "OUT OF STOCK"
            : qty >= limit
            ? "LIMIT REACHED"
            : added && qty > 0
            ? "ADD ANOTHER"
            : "ADD TO CART"}

        </button>

        {added && qty > 0 && (

          <small
            className="ff-added"
            role="status"
          >
            In cart: {qty}
          </small>

        )}

      </div>

    </article>

  );

}


// ================= Special Offer Banner =================

export function OfferBanner({ products = [] }) {

  const affordable = products.filter(
    (product) =>
      Number(product.price) > 0 &&
      Number(product.price) < 50 &&
      product.stock !== 0
  );

  const hasBudget = affordable.length > 0;

  const candidates = affordable.filter(
    (product) => product.image
  );

  const ordered = [...candidates].sort((a, b) => {

    const score = (product) =>
      (product.image.startsWith("/img/") ? 2 : 0) +
      (product.type === "Topwear" ? 1 : 0);

    return score(b) - score(a);

  });

  const first = ordered[0];

  const second =
    ordered.find(
      (product) =>
        product.image !== first?.image &&
        product.category !== first?.category
    ) ||
    ordered.find(
      (product) => product.image !== first?.image
    );

  const featured = hasBudget

    ? [first, second].filter(Boolean)

    : [
        {
          image: "/img/p_img52.png",
          name: "Denim style"
        },
        {
          image: "/img/p_img5.png",
          name: "Casual style"
        }
      ];


  return (

    <section
      className="ff-offer"
      aria-label="Featured edit"
    >

      <div className="ff-offer-copy">

        <p>THE EVERYDAY EDIT</p>

        <h2>
          {hasBudget ? (
            <>
              STYLES
              <br />
              UNDER $50
            </>
          ) : (
            <>
              DISCOVER
              <br />
              YOUR STYLE
            </>
          )}
        </h2>

        <Link
          className="ff-light-button"
          to={
            hasBudget
              ? "/collection?maxPrice=50"
              : "/collection"
          }
        >

          SHOP THE EDIT
          <span aria-hidden="true">→</span>

        </Link>

      </div>

      <div
        className={
          "ff-offer-photos" +
          (featured.length < 2
            ? " ff-offer-single"
            : "")
        }
      >

        {featured.map((product) => (

          <ProductPhoto
            key={product.image}
            src={product.image}
            alt={product.name}
          />

        ))}

      </div>

    </section>

  );

}


// ================= Season Collection =================

export function SeasonCollection() {

  const categories = [
    {
      name: "Men",
      image: "/img/p_img46.png"
    },
    {
      name: "Women",
      image: "/img/p_img34.png"
    }
  ];


  return (

    <section
      className="ff-section ff-season"
      aria-label="Season collection"
    >

      <div className="ff-section-heading">

        <h2>
          THE SEASON <span>EDIT</span>
        </h2>

      </div>

      <div className="ff-season-grid">

        {categories.map((item) => (

          <Link
            key={item.name}
            to={`/collection?category=${item.name}`}
            className="ff-season-card"
          >

            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
            />

            <div>

              <h3>
                {item.name === "Men"
                  ? "THE MEN'S EDIT"
                  : "THE WOMEN'S EDIT"}
              </h3>

              <span>Explore collection →</span>

            </div>

          </Link>

        ))}

      </div>

    </section>

  );

}


// ================= Customer Review Image Carousel =================

export function ReviewSection({ products }) {
  const { reviews } = useContext(CommonContext);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [fallbackProducts, setFallbackProducts] = useState([]);
  const [hovered, setHovered] = useState(false);
  const total = reviews.length;

  // Supports the existing <ReviewSection /> as well as products={data}.
  useEffect(() => {
    if (Array.isArray(products) || !total) return;
    let activeRequest = true;
    loadProducts()
      .then(items => {
        if (activeRequest) setFallbackProducts(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (activeRequest) setFallbackProducts([]);
      });
    return () => { activeRequest = false; };
  }, [products, total]);

  useEffect(() => {
    if (total <= 1 || !playing || hovered) return;
    const timer = setTimeout(() => {
      setActive(previous => (previous + 1) % total);
    }, 4000);
    return () => clearTimeout(timer);
  }, [active, total, playing, hovered]);

  const catalog = Array.isArray(products) ? products : fallbackProducts;
  const visibleReviews = total
    ? Array.from({ length: Math.min(2, total) }, (_, index) =>
        reviews[(active + index) % total])
    : [];

  return (
    <section className="review-gallery" aria-labelledby="review-gallery-heading">
      <div className="review-gallery-heading">
        <h2 id="review-gallery-heading">CUSTOMER <span>LOVE</span></h2>
        <p>Product feedback saved on this device.</p>
      </div>

      {total > 0 ? (
        <div className="review-gallery-slider"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}>

          {total > 1 && (
            <button type="button" className="review-gallery-arrow review-gallery-prev"
              onClick={() => setActive(previous => (previous - 1 + total) % total)}
              aria-label="Previous review">
              <span aria-hidden="true" />
            </button>
          )}

          <div
            className={"review-gallery-grid" + (total === 1 ? " review-gallery-single" : "")}
            key={active}
            aria-live={playing ? "off" : "polite"}
          >
            {visibleReviews.map(review => {
              const product = catalog.find(item => productKey(item) === String(review.productId));
              const rating = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 1)));

              return (
                <article className="review-gallery-card" key={review.productId}>
                  <Link to={`/product/${review.productId}`} className="review-gallery-image">
                    <ProductPhoto src={product?.image} alt={review.productName} />
                  </Link>

                  <div className="review-gallery-content">
                    <div className="review-gallery-stars" aria-label={`${rating} out of 5 stars`}>
                      {"★".repeat(rating)}{"☆".repeat(5 - rating)}
                    </div>

                    <Link to={`/product/${review.productId}`} className="review-gallery-title">
                      {review.productName}
                    </Link>

                    <p className="review-gallery-message">“{review.comment}”</p>

                    <div className="review-gallery-user">
                      <div className="review-gallery-avatar" aria-hidden="true">U</div>
                      <div>
                        <h4>Your Review</h4>
                        <p>Product feedback</p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {total > 1 && (
            <button type="button" className="review-gallery-arrow review-gallery-next"
              onClick={() => setActive(previous => (previous + 1) % total)}
              aria-label="Next review">
              <span aria-hidden="true" />
            </button>
          )}

          {total > 1 && (
            <button type="button" className="review-gallery-pause"
              onClick={() => setPlaying(previous => !previous)}>
              {playing ? "Pause slideshow" : "Play slideshow"}
            </button>
          )}
        </div>
      ) : (
        <div className="review-gallery-empty">
          <p>No product reviews yet.</p>
          <Link to="/collection">Explore products and write a review →</Link>
        </div>
      )}
    </section>
  );
}
