import React from "react";
import { Link } from "react-router-dom";
import "./ShopByCategory.css";

const categories = [
  { name: "Men", image: "/img/p_img8.png" },
  { name: "Women", image: "/img/p_img13.png" },
  { name: "Kids", image: "/img/p_img14.png" },
];

export default function ShopByCategory() {
  return (
    <section className="forever-categories" aria-labelledby="category-heading">
      <div className="forever-category-header">
        <h2 id="category-heading">SHOP BY <span>CATEGORY</span></h2>
        <Link className="forever-category-all" to="/collection">
          View all collections <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="forever-category-grid">
        {categories.map((category) => (
          <Link
            key={category.name}
            className="forever-category-card"
            to={`/collection?category=${encodeURIComponent(category.name)}`}
            aria-label={`Shop ${category.name}`}
          >
            <div className="forever-category-image">
              <img src={category.image} alt="" loading="lazy" />
            </div>

            <div className="forever-category-label">
              <h3>{category.name}</h3>
              <span aria-hidden="true" className="forever-category-arrow" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
