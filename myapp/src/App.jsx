import React, { useContext, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, Link, useLocation, useNavigate } from "react-router-dom";
import Home from "./Pages/Home";
import Contect from "./Pages/Contect";
import About from "./Pages/About";
import Collection from "./Pages/Collection";
import Adminpanel from "./Pages/Adminpanel";
import ProductsDetails from "./Components/ProductsDelatis";
import YourCards from "./Components/YourCards";
import Loginpage from "./Components/Loginpage";
import Wishlist from "./Pages/Wishlist";
import CustomerProvider from "./Components/CustomerContext";
import MyAccount from "./Pages/MyAccount";
import Offcanvas from "bootstrap/js/dist/offcanvas";
import { CommonContext } from "./Components/CommonContext";
import { HeartIcon } from "./Components/StorefrontExtras";
import "./Components/LuxuryNavbar.css";

const shoppingLinks = [
  { to: "/", label: "Home" },
  { to: "/collection?sort=newest", label: "New Arrivals" },
  { to: "/collection?category=Men", label: "Men" },
  { to: "/collection?category=Women", label: "Women" },
  { to: "/collection?category=Kids", label: "Kids" },
  { to: "/collection", label: "Collection" },
];

const accountLinks = [
  { to: "/account", label: "My Account" },
  { to: "/account/orders", label: "My Orders" },
  { to: "/track-order", label: "Track Your Order" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/cart", label: "Shopping Cart" },
];

const storeLinks = [
  { to: "/About", label: "About Us" },
  { to: "/Contect", label: "Contact Us" },
  { to: "/Adminpanel", label: "Admin Panel" },
];

function activeLink(to, location) {
  if (location.pathname === "/") return to === "/";
  if (location.pathname.toLowerCase() !== "/collection") return false;
  const params = new URLSearchParams(location.search);
  const categories = params.getAll("category");
  if (categories.length === 1) {
    return to === "/collection?category=" + categories[0];
  }
  if (!categories.length && params.get("sort") === "newest" && !params.get("q")) {
    return to === "/collection?sort=newest";
  }
  return to === "/collection";
}

function Count({ value }) {
  return value > 0 ? (
    <span className="ffl-count" aria-hidden="true">{value > 99 ? "99+" : value}</span>
  ) : null;
}

function LuxuryNavbar() {
  const { cartItems, wishlist } = useContext(CommonContext);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const wishlistCount = wishlist.length;
  const location = useLocation();
  const navigate = useNavigate();

  const drawerElement = useRef(null);
  const drawer = useRef(null);
  const menuButton = useRef(null);
  const searchButton = useRef(null);
  const searchInput = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const element = drawerElement.current;
    if (!element) return;
    const instance = Offcanvas.getOrCreateInstance(element);
    drawer.current = instance;
    const shown = () => setMenuOpen(true);
    const hidden = () => {
      setMenuOpen(false);
      // Bootstrap's programmatic API does not return keyboard focus to the trigger.
      menuButton.current?.focus({ preventScroll: true });
    };
    element.addEventListener("shown.bs.offcanvas", shown);
    element.addEventListener("hidden.bs.offcanvas", hidden);
    return () => {
      element.removeEventListener("shown.bs.offcanvas", shown);
      element.removeEventListener("hidden.bs.offcanvas", hidden);
      instance.dispose();
      drawer.current = null;
    };
  }, []);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    setSearchOpen(false);
    drawer.current?.hide();
  }, [location.key]);

  function openMenu() {
    setSearchOpen(false);
    drawer.current?.show();
  }

  function toggleSearch() {
    if (searchOpen) {
      setSearchOpen(false);
      return;
    }
    setQuery(location.pathname === "/collection"
      ? new URLSearchParams(location.search).get("q") || ""
      : "");
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    searchButton.current?.focus({ preventScroll: true });
  }

  function submitSearch(event) {
    event.preventDefault();
    const value = query.trim();
    setSearchOpen(false);
    navigate(value ? "/collection?q=" + encodeURIComponent(value) : "/collection");
  }

  return (
    <>
      <header className="ffl-navbar">
        <Link className="ffl-announcement" to="/collection?sort=newest">
          Discover the latest fashion collection <span aria-hidden="true">→</span>
        </Link>

        <div className="ffl-main">
          <div className="ffl-actions ffl-actions-left">
            <button
              ref={menuButton}
              type="button"
              className="ffl-icon ffl-menu-button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="foreverLuxuryMenu"
              onClick={openMenu}
            >
              <span className="ffl-menu-lines" aria-hidden="true"><span /><span /><span /></span>
            </button>
            <button
              ref={searchButton}
              type="button"
              className="ffl-icon"
              aria-label={searchOpen ? "Close product search" : "Search products"}
              aria-expanded={searchOpen}
              aria-controls="foreverLuxurySearch"
              onClick={toggleSearch}
            >
              <img src="/img/download1.png" alt="" />
              <span className="ffl-search-label">Search</span>
            </button>
          </div>

          <Link to="/" className="ffl-logo" aria-label="Forever home">
            <img src="/img/download.png" alt="Forever" />
          </Link>

          <div className="ffl-actions ffl-actions-right">
            <Link to="/account" className="ffl-icon" aria-label="Account">
              <img src="/img/download2.png" alt="" />
            </Link>
            <Link to="/wishlist" className="ffl-icon" aria-label="Wishlist">
              <HeartIcon />
              <Count value={wishlistCount} />
              {wishlistCount > 0 && <span className="ffl-sr">, {wishlistCount} saved products</span>}
            </Link>
            <Link to="/cart" className="ffl-icon" aria-label="Shopping cart">
              <img src="/img/download3.png" alt="" />
              <Count value={cartCount} />
              {cartCount > 0 && <span className="ffl-sr">, {cartCount} items</span>}
            </Link>
          </div>
        </div>

        <nav className="ffl-category-nav" aria-label="Main navigation">
          <ul className="ffl-nav-list">
            {shoppingLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} aria-current={activeLink(to, location) ? "page" : undefined}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {searchOpen && (
          <div className="ffl-search-panel" id="foreverLuxurySearch">
            <form role="search" className="ffl-search-form" onSubmit={submitSearch}
              onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); closeSearch(); } }}>
              <img src="/img/download1.png" alt="" />
              <input
                ref={searchInput}
                aria-label="Search the collection"
                type="search"
                placeholder="Search for shirts, jackets, dresses..."
                maxLength={120}
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
              <button type="submit" className="ffl-search-submit">SEARCH</button>
              <button type="button" className="ffl-search-close" onClick={closeSearch} aria-label="Close search">×</button>
            </form>
          </div>
        )}
      </header>

      <div
        ref={drawerElement}
        id="foreverLuxuryMenu"
        className="offcanvas offcanvas-start ffl-drawer"
        tabIndex={-1}
        aria-labelledby="foreverLuxuryMenuTitle"
      >
        <div className="offcanvas-header ffl-drawer-heading">
          <h2 id="foreverLuxuryMenuTitle"><img src="/img/download.png" alt="Forever Menu" /></h2>
          <button type="button" className="btn-close" aria-label="Close menu" onClick={() => drawer.current?.hide()} />
        </div>
        <nav className="offcanvas-body ffl-drawer-body" aria-label="Menu navigation">
          <ul className="ffl-drawer-list">
            {shoppingLinks.map(({ to, label }) => (
              <li key={to}><Link to={to} onClick={() => drawer.current?.hide()}>{label}<span aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
          <h3>YOUR ACCOUNT</h3>
          <ul className="ffl-drawer-list">
            {accountLinks.map(({ to, label }) => (
              <li key={to}><Link to={to} onClick={() => drawer.current?.hide()}>{label}<span aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
          <h3>STORE</h3>
          <ul className="ffl-drawer-list">
            {storeLinks.map(({ to, label }) => (
              <li key={to}><Link to={to} onClick={() => drawer.current?.hide()}>{label}<span aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}

export default function App() {
  return (
    <CustomerProvider>
    <BrowserRouter>
      <LuxuryNavbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Contect" element={<Contect />} />
        <Route path="/About" element={<About />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/Adminpanel" element={<Adminpanel />} />
        <Route path="/login" element={<Loginpage key="login" />} />
        <Route path="/register" element={<Loginpage key="register" register />} />
        <Route path="/account" element={<MyAccount />} />
        <Route path="/account/orders" element={<MyAccount page="orders" />} />
        <Route path="/track-order" element={<MyAccount page="tracking" />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<YourCards />} />
        <Route path="/product/:id" element={<ProductsDetails />} />
      </Routes>

      <footer className="foter">
        <div className="foterbox1">
          <img src="/img/download.png" alt="Forever" />
          <p>
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry. Lorem Ipsum has been the industry's standard dummy text
            ever since the 1500s, when an unknown printer took a galley of type
            and scrambled it to make a type specimen book.
          </p>
        </div>
        <div className="foterbox2">
          <p>COMPANY</p>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/About">About Us</Link></li>
            <li><Link to="/track-order">Track your order</Link></li>
            <li>Delivery</li>
            <li>Privacy Policy</li>
          </ul>
        </div>
        <div className="foterbox3">
          <h1 className="foterbox3p1">GET IN TOUCH</h1>
          <div className="foterbox3-1">
            <p className="foterbox3p2">+1-212-456-7890</p>
            <p className="foterbox3p3">contact@foreveryou.com</p>
          </div>
        </div>
      </footer>
      <div className="container-copy">
        <p>Copyright 2024@ forever.com - All Right Reserved.</p>
      </div>
    </BrowserRouter>
    </CustomerProvider>
  );
}
