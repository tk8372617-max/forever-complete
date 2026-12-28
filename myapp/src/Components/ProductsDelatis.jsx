import React, {
  useContext,
  useEffect,
  useState
} from "react";

import { Link, useParams } from "react-router-dom";

import { loadProducts } from "../api";

import {
  CommonContext,
  productKey,
  cartLimit
} from "./CommonContext";

import {
  money,
  originalPrice,
  ProductPhoto,
  ProductCard,
  HeartIcon
} from "./StorefrontExtras";

import "./ProductDetails.css";


function ProductView({ item, catalog }) {

  const {
    cartItems,
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    saveReview,
    deleteReview
  } = useContext(CommonContext);

  const id = productKey(item);

  const alreadyInCart =
    cartItems.find(
      (product) => productKey(product) === id
    )?.qty || 0;

  const available = Math.max(
    0,
    cartLimit(item) - alreadyInCart
  );

  const sizes = Array.isArray(item.sizes)
    ? item.sizes
    : [];

  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const saved = wishlist.includes(id);

  const savedReview = reviews.find(
    (review) => review.productId === id
  );

  const [rating, setRating] = useState(
    savedReview?.rating || 5
  );

  const [comment, setComment] = useState(
    savedReview?.comment || ""
  );

  const [reviewMessage, setReviewMessage] = useState("");

  const oldPrice = originalPrice(item);

  const related = catalog
    .filter(
      (product) =>
        productKey(product) !== id &&
        product.category === item.category
    )
    .slice(0, 4);


  const handleAddToCart = () => {

    if (!available) return;

    addToCart(item, Math.min(qty, available));

    setQty(1);
    setAdded(true);

  };


  const submitReview = (event) => {

    event.preventDefault();

    if (!comment.trim()) return;

    saveReview(item, rating, comment);

    setReviewMessage(
      "Review saved on this device."
    );

  };


  return (

    <main className="ff-section ff-detail">

      {/* ================= Breadcrumb ================= */}

      <div className="ff-detail-breadcrumb">

        <Link to="/collection">Collection</Link>

        {" / "}

        {item.category}

        {" / "}

        {item.name}

      </div>


      {/* ================= Product Details ================= */}

      <div className="pd-layout">

        {/* Product Image */}

        <div className="pd-image">

          <ProductPhoto
            src={item.image}
            alt={item.name}
          />

        </div>


        {/* Product Information */}

        <div className="pd-info">

          <h1>{item.name}</h1>

          <p className="pd-category">
            {item.category} / {item.type}
          </p>


          {/* Rating */}

          {savedReview && (

            <div className="pd-rating">

              {"★".repeat(savedReview.rating)}
              {"☆".repeat(5 - savedReview.rating)}

              <span>
                {" "}Your review
              </span>

            </div>

          )}


          {/* Product Price */}

          <div className="pd-price">

            <strong>
              {money(item.price)}
            </strong>

            {oldPrice && (

              <del>
                {money(oldPrice)}
              </del>

            )}

          </div>


          {/* Description */}

          {item.description && (

            <p className="pd-description">
              {item.description}
            </p>

          )}


          {/* Size Selection */}

          <div className="pd-size-section">

            <p>Select Size</p>

            {sizes.length > 0 ? (

              <div className="pd-sizes">

                {sizes.map((size) => (

                  <label
                    key={size}
                    className="pd-size-label"
                  >

                    <input
                      type="radio"
                      name="product-size"
                      value={size}
                      checked={selectedSize === size}
                      onChange={() => setSelectedSize(size)}
                    />

                    <span>{size}</span>

                  </label>

                ))}

              </div>

            ) : (

              <small className="pd-size-note">
                Sizes not specified.
              </small>

            )}

            {sizes.length > 0 && (

              <small className="pd-size-note">
                Size selection is currently a preview.
                It is not saved at checkout.
              </small>

            )}

          </div>


          {/* Quantity Selection */}

          <div className="pd-quantity-section">

            <p>Quantity</p>

            <div className="pd-quantity">

              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1 || !available}
                onClick={() =>
                  setQty((previous) =>
                    Math.max(1, previous - 1)
                  )
                }
              >
                −
              </button>

              <span aria-live="polite">
                {available
                  ? Math.min(qty, available)
                  : 0}
              </span>

              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!available || qty >= available}
                onClick={() =>
                  setQty((previous) =>
                    Math.min(available, previous + 1)
                  )
                }
              >
                +
              </button>

            </div>

          </div>


          {/* Add To Cart */}

          <button
            type="button"
            className="pd-add-to-cart"
            disabled={!available}
            onClick={handleAddToCart}
          >

            {item.stock === 0
              ? "OUT OF STOCK"
              : !available
              ? "LIMIT REACHED"
              : "ADD TO CART"}

          </button>


          {/* Wishlist Button */}

          <button
            type="button"
            className={
              "pd-wishlist" +
              (saved ? " pd-wishlist-active" : "")
            }
            aria-pressed={saved}
            onClick={() => toggleWishlist(item)}
          >

            <HeartIcon filled={saved} />

            {saved
              ? "Remove from Wishlist"
              : "Add to Wishlist"}

          </button>


          {/* Stock Status */}

          <p
            className={
              item.stock === 0
                ? "pd-out-stock"
                : "pd-in-stock"
            }
          >

            {item.stock === 0
              ? "● Out of Stock"
              : Number.isInteger(item.stock)
              ? `● In Stock (${item.stock} available)`
              : "Stock not tracked"}

          </p>


          {/* Cart Confirmation */}

          {added && alreadyInCart > 0 && (

            <div
              className="pd-cart-success"
              role="status"
            >

              In Cart: {alreadyInCart}

              <Link to="/cart">
                View Cart →
              </Link>

            </div>

          )}


          <div className="pd-delivery">

            <p>Cash on delivery available.</p>

            <Link to="/Contect">
              Contact our store
            </Link>

          </div>

        </div>

      </div>


      {/* ================= Product Review ================= */}

      <section className="ff-detail-review">

        <h2>Your Product Review</h2>

        <p>
          Reviews are saved on this device only.
        </p>

        <form onSubmit={submitReview}>

          <label htmlFor="ff-review-rating">
            Rating
          </label>

          <select
            id="ff-review-rating"
            value={rating}
            onChange={(event) =>
              setRating(Number(event.target.value))
            }
          >

            {[5, 4, 3, 2, 1].map((value) => (

              <option key={value} value={value}>
                {value} / 5 stars
              </option>

            ))}

          </select>


          <label htmlFor="ff-review-comment">
            Review
          </label>

          <textarea
            id="ff-review-comment"
            required
            maxLength={500}
            rows={4}
            value={comment}
            placeholder="Write your review"
            onChange={(event) => {
              setComment(event.target.value);
              setReviewMessage("");
            }}
          />


          <div className="ff-review-actions">

            <button
              type="submit"
              className="ff-add-button"
            >
              SAVE REVIEW
            </button>

            {savedReview && (

              <button
                type="button"
                className="ff-review-delete"
                onClick={() => {
                  deleteReview(item);
                  setComment("");
                  setRating(5);
                  setReviewMessage("Review removed.");
                }}
              >
                Delete Review
              </button>

            )}

          </div>

          {reviewMessage && (
            <p role="status">{reviewMessage}</p>
          )}

        </form>

      </section>


      {/* ================= Related Products ================= */}

      {related.length > 0 && (

        <section className="ff-related">

          <div className="ff-section-heading">

            <h2>
              RELATED <span>PRODUCTS</span>
            </h2>

          </div>

          <div className="ff-wishlist-grid">

            {related.map((product) => (

              <ProductCard
                key={productKey(product)}
                data={product}
              />

            ))}

          </div>

        </section>

      )}

    </main>

  );

}


export default function ProductsDetails() {

  const { id } = useParams();

  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {

    let active = true;

    loadProducts()
      .then((data) => {

        if (active) {
          setCatalog(
            Array.isArray(data) ? data : []
          );
        }

      })
      .catch(() => {

        if (active) {
          setError(true);
        }

      });

    return () => {
      active = false;
    };

  }, []);


  if (error) {

    return (

      <main className="ff-section" role="alert">

        Unable to load this product.

        <Link to="/collection">
          Browse Collections
        </Link>

      </main>

    );

  }


  if (!catalog) {

    return (

      <main className="ff-section" role="status">
        Loading product...
      </main>

    );

  }


  const item = catalog.find(
    (product) => productKey(product) === String(id)
  );


  if (!item) {

    return (

      <main className="ff-section">

        Product not found.

        <Link to="/collection">
          Browse Collections
        </Link>

      </main>

    );

  }


  return (

    <ProductView
      key={id}
      item={item}
      catalog={catalog}
    />

  );

}