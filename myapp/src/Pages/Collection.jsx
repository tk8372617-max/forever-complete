import React, { useEffect, useState } from "react";
import { loadProducts } from "../api";
import { useSearchParams } from "react-router-dom";
import Cards from "../Components/Cards";

const categories = ["Men", "Women", "Kids"];
const types = ["Topwear", "Bottomwear", "Winterwear"];

function FilterBox({ title, options, selected, onChange, className }) {
  return (
    <section className={className} aria-label={title}>
      <div className="sidebarcheckbox">
        <p className="sidebar-categoriep">{title}</p>
        {options.map((option) => (
          <label className="sidebarcheckboxp2" key={option}>
            <input
              type="checkbox"
              value={option}
              checked={selected.includes(option)}
              onChange={() => onChange(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

export default function Collection() {
  function removeBudget() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("maxPrice");
    setSearchParams(nextParams, { replace: true });
  }

  const [data, setData] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawMaxPrice = searchParams.get("maxPrice");
  const maxPrice = rawMaxPrice !== null && Number.isFinite(Number(rawMaxPrice)) && Number(rawMaxPrice) > 0 ? Number(rawMaxPrice) : null;
  const selectedCategories = categories.filter((category) =>
    searchParams.getAll("category").includes(category)
  );

  // The URL stores category selections, so category links, refresh,
  // and browser Back/Forward always show the matching products.
  function setSelectedCategories(nextCategories) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("category");
    nextCategories.forEach((category) => nextParams.append("category", category));
    setSearchParams(nextParams, { replace: true });
  }

  function toggleCategory(value) {
    setSelectedCategories(
      selectedCategories.includes(value)
        ? selectedCategories.filter((category) => category !== value)
        : [...selectedCategories, value]
    );
  }
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [sortBy, setSortBy] = useState("relevant");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadProducts()
      .then((products) => {
        if (active) setData(Array.isArray(products) ? products : []);
      })
      .catch(() => {
        if (active) setError("Unable to load products. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const toggleFilter = (value, setSelected) => {
    setSelected((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  // Return a new array, so sorting does not mutate the original catalog.
  const filterdata = data.filter(
    (item) =>
      (!selectedCategories.length || selectedCategories.includes(item.category)) &&
      (!selectedTypes.length || selectedTypes.includes(item.type)) &&
      (maxPrice === null || Number(item.price) < maxPrice)
  );

  if (sortBy === "low-high") {
    filterdata.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "high-low") {
    filterdata.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return (
    <div className="collection collection-page">
      <aside className="sidebar" aria-label="Product filters">
        <div className="sidebar-header">
          <div className="collection-filter-heading">
            <p className="sidebar-headerp">FILTERS</p>
            {(selectedCategories.length > 0 || selectedTypes.length > 0 || maxPrice !== null) && (
              <button
                type="button"
                className="clear-filters"
                onClick={() => {
                  const nextParams = new URLSearchParams(searchParams);
                  nextParams.delete("category");
                  nextParams.delete("maxPrice");
                  setSearchParams(nextParams, { replace: true });
                  setSelectedTypes([]);
                }}
              >
                Clear
              </button>
            )}
          </div>

          {maxPrice !== null && (
            <div className="ff-budget-filter">Under ${maxPrice} <button type="button" onClick={removeBudget}>Remove</button></div>
          )}

          <FilterBox
            title="CATEGORIES"
            options={categories}
            selected={selectedCategories}
            onChange={toggleCategory}
            className="sidebar-categorie"
          />
          <FilterBox
            title="TYPE"
            options={types}
            selected={selectedTypes}
            onChange={(value) => toggleFilter(value, setSelectedTypes)}
            className="sidebar-TYPE"
          />
        </div>
      </aside>

      <div className="main">
        <div className="main-header">
          <div className="collaction-info">
            <p className="collaction-infop">
              {selectedCategories.length === 1 ? selectedCategories[0].toUpperCase() : "ALL"} <span>COLLECTIONS</span>
            </p>
            <div className="collactiondiv"></div>
          </div>

          <div className="collaction-Select">
            <select
              className="Colllactions1"
              name="sortBy"
              id="sortBy"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="relevant">Sort by: Relevant</option>
              <option value="low-high">Sort by: Low to High</option>
              <option value="high-low">Sort by: High to Low</option>
            </select>
          </div>
        </div>

        <div className="main-body">
          {loading ? (
            <p className="collection-message" role="status">Loading products...</p>
          ) : error ? (
            <p className="collection-message" role="alert">{error}</p>
          ) : filterdata.length === 0 ? (
            <p className="collection-message">No products match your filters.</p>
          ) : (
            <div className="mainbody">
              {filterdata.map((item) => (
                <Cards key={item.id ?? item._id} data={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
