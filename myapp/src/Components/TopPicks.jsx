import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CommonContext, productKey } from "./CommonContext";
import { ProductPhoto, WishlistButton, money, originalPrice } from "./StorefrontExtras";
import "./TopPicks.css";

const dateValue = (product) => Date.parse(product.createdAt) || 0;
const localImage = (product) => typeof product.image === "string" && product.image.startsWith("/img/");
const sales = (product) => Math.max(0, Number(product.soldCount ?? product.salesCount ?? 0) || 0);
const isBestSeller = (product) => product.bestseller === true || product.bestSeller === true || sales(product) > 0;

function PicksCard({ product, review }) {
  const id = productKey(product);
  const oldPrice = originalPrice(product);
  const sizes = Array.isArray(product.sizes)
    ? [...new Set(product.sizes.filter(size => typeof size === "string" && size.trim()))]
    : [];

  return (
    <article className="ftp-card">
      <div className="ftp-media">
        <Link to={`/product/${encodeURIComponent(id)}`} aria-label={product.name}>
          <ProductPhoto src={product.image} alt={product.name} className="ftp-image" />
        </Link>
        {oldPrice && (
          <span className="ftp-discount">
            -{Math.floor((1 - Number(product.price) / oldPrice) * 100)}%
          </span>
        )}
        <WishlistButton product={product} />
      </div>
      <div className="ftp-info">
        <div className="ftp-product-row">
          <Link className="ftp-name" to={`/product/${encodeURIComponent(id)}`}>{product.name}</Link>
          <div className="ftp-price">
            <strong>{money(product.price)}</strong>
            {oldPrice && <del>{money(oldPrice)}</del>}
          </div>
        </div>
        {review && <p className="ftp-rating">★ {review.rating}/5 <span>· Your review</span></p>}
        {sizes.length > 0 && (
          <div className="ftp-sizes" aria-label="Listed sizes">
            {sizes.map(size => <span key={size}>{size}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

export default function TopPicks({ products = [] }) {
  const [active, setActive] = useState("latest");
  const { reviews } = useContext(CommonContext);

  const catalog = (Array.isArray(products) ? products : [])
    .filter(product => product && product.name && (product.id ?? product._id) != null
      && Number.isFinite(Number(product.price)) && Number(product.price) >= 0);

  const latest = [...catalog].sort((a, b) =>
    dateValue(b) - dateValue(a) || Number(localImage(b)) - Number(localImage(a))
  );
  const bestSellers = catalog.filter(isBestSeller)
    .sort((a, b) => sales(b) - sales(a));
  const discounted = catalog.filter(product => originalPrice(product) !== null);
  const affordable = catalog.filter(product => Number(product.price) > 0 && Number(product.price) < 50)
    .sort((a, b) => Number(localImage(b)) - Number(localImage(a)) || Number(a.price) - Number(b.price));
  // Don't claim that curated seed products are best sellers or discounted.
  const featured = [...latest.slice(4), ...latest.slice(0, 4)];
  const tabs = [
    { id: "latest", label: latest.some(dateValue) ? "New Arrivals" : "Latest Styles", items: latest },
    { id: "featured", label: bestSellers.length ? "Best Sellers" : "Featured Picks", items: bestSellers.length ? bestSellers : featured },
    { id: "offers", label: discounted.length ? "Sale" : "Under $50", items: discounted.length ? discounted : affordable },
  ];
  const selected = tabs.find(tab => tab.id === active);
  const visible = selected.items.slice(0, 4);
  const viewAll = active === "latest" && latest.some(dateValue)
    ? "/collection?sort=newest"
    : active === "offers" && !discounted.length
      ? "/collection?maxPrice=50"
      : "/collection";

  return (
    <section className="ftp-section" aria-labelledby="ftp-heading">
      <h2 id="ftp-heading">Top Picks <span>For You</span></h2>
      <div className="ftp-tabs" role="group" aria-label="Top picks filter">
        {tabs.map(tab => (
          <button
            type="button"
            key={tab.id}
            className={"ftp-tab" + (active === tab.id ? " ftp-active" : "")}
            aria-pressed={active === tab.id}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="ftp-panel" aria-label={selected.label}>
        {visible.length > 0 ? (
          <div className="ftp-grid">
            {visible.map(product => (
              <PicksCard key={productKey(product)} product={product}
                review={reviews.find(review => review.productId === productKey(product))} />
            ))}
          </div>
        ) : (
          <p className="ftp-empty" role="status">
            {catalog.length ? "No matching styles right now." : "No products available yet."}
          </p>
        )}
      </div>
      <Link className="ftp-view-all" to={viewAll}>
        View all items <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
