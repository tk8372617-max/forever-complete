import React, { useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { placeOrder } from "../api";
import { CommonContext, cartLimit, productKey } from "./CommonContext";
import "./YourCards.css";
import { useCustomer } from "./CustomerContext";

const money = (value) => "$" + Number(value).toFixed(2);
const emptyDetails = { name: "", email: "", address: "" };

function CartPhoto({ item }) {
  const [failed, setFailed] = useState(null);
  const image = Array.isArray(item.image) ? item.image[0] : item.image;

  return image && failed !== image ? (
    <img
      src={image}
      alt={item.name}
      onError={() => setFailed(image)}
    />
  ) : (
    <span className="ffc-missing">No image</span>
  );
}

export default function YourCards() {
  const { customer, loading: accountLoading, refresh: refreshAccount } = useCustomer();
  const { cartItems, addToCart, removeToCart, clearCart } =
    useContext(CommonContext);

  const [checkout, setCheckout] = useState(false);
  const [details, setDetails] = useState(emptyDetails);
  const [sending, setSending] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const formRef = useRef(null);

 const subtotal = cartItems.reduce(
  (sum, item) => sum + Number(item.price) * item.qty,
  0
);

const quantity = cartItems.reduce(
  (sum, item) => sum + item.qty,
  0
);

const shipping = cartItems.length ? 10 : 0;

const total = subtotal + shipping;


  // Update Customer Details

  function updateDetails(e) {
    const { name, value } = e.target;

    setDetails(previous => ({
      ...previous,
      [name]: value
    }));

    setError("");
  }

  // Open Checkout

  function openCheckout() {
    setCheckout(true);
    setError("");
    if (customer) {
      setDetails(previous => ({ ...previous, name: previous.name || customer.name, email: customer.email }));
    }

    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    });
  }

  // Remove Complete Product

  function removeProduct(item) {
    for (let count = 0; count < item.qty; count++) {
      removeToCart(item);
    }
  }

  // Submit Order

  async function submitOrder(e) {
    e.preventDefault();

    if (submitting.current || !cartItems.length) {
      return;
    }

    submitting.current = true;

    setSending(true);
    setError("");

    try {
      const result = await placeOrder({
        name: details.name.trim(),
        email: customer?.email || details.email.trim(),
        requireAccount: Boolean(customer),
        address: details.address.trim(),

        items: cartItems.map(item => ({
          id: item.id ?? item._id,
          qty: item.qty
        }))
      });

      setOrder(result);
      clearCart();
      setCheckout(false);
      setDetails(emptyDetails);

    } catch (err) {

      setError(
        err.message || "Unable to place order."
      );
      if (err.status === 401) refreshAccount();

    } finally {

      submitting.current = false;
      setSending(false);

    }
  }

  return (

    <div className="ffc-cart">

      {/* Breadcrumb */}

      <div className="ffc-breadcrumb">

        <Link to="/">Home</Link>

        <span>/</span>

        Shopping Bag

      </div>


      {/* Cart Heading */}

      <div className="ffc-heading">

        <div>

          <h1>
            YOUR <span>CART</span>
          </h1>

          <p>
            {quantity} items in your shopping bag
          </p>

        </div>

        <Link
          to="/collection"
          className="ffc-continue"
        >
          Continue Shopping →
        </Link>

      </div>


      {/* Order Confirmation */}

      {order && !cartItems.length && (

        <div
          className="ffc-confirmation"
          role="status"
        >

          <span className="ffc-check">✓</span>

          <div>

            <h2>
              Order Placed Successfully!
            </h2>

            <p>
              Order ID: <strong>{order.id}</strong>
            </p>

            {order.status && (
              <p>Order Status: {order.status}</p>
            )}

            {order.total != null && (
              <p>Total: {money(order.total)}</p>
            )}

            <p>
              Payment Method: Cash on Delivery
            </p>

            <p>
              Save your Order ID for future reference.
            </p>
            {order.linkedToAccount && customer && (
              <p><Link to={"/track-order?order=" + encodeURIComponent(order.id)}>
                Track your order →
              </Link></p>
            )}

          </div>

        </div>

      )}


      {/* Empty Cart */}

      {!cartItems.length ? (

        <div className="ffc-empty">

          <h2>
            Your Shopping Cart Is Empty
          </h2>

          <p>
            Explore our latest fashion collection.
          </p>

          <Link
            to="/collection"
            className="ffc-primary"
          >
            CONTINUE SHOPPING
          </Link>

        </div>

      ) : (

        <div className="ffc-layout">

          {/* Product List */}

          <div className="ffc-products">

            <div className="ffc-list-header">

              <span>Product</span>

              <span>Quantity</span>

              <span>Total</span>

            </div>

            {cartItems.map(item => (

              <div
                className="ffc-item"
                key={productKey(item)}
              >

                {/* Product Image */}

                <Link
                  to={`/product/${productKey(item)}`}
                  className="ffc-image"
                >

                  <CartPhoto item={item} />

                </Link>


                {/* Product Information */}

                <div className="ffc-item-info">

                  <Link
                    to={`/product/${productKey(item)}`}
                  >
                    {item.name}
                  </Link>

                  <p className="ffc-category">
                    {item.category}
                  </p>

                  <p className="ffc-unit-price">
                    {money(item.price)}
                  </p>

                  <button
                    type="button"
                    className="ffc-remove"
                    disabled={sending}
                    onClick={() => removeProduct(item)}
                  >
                    Remove
                  </button>

                </div>


                {/* Quantity */}

                <div className="ffc-quantity">

                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={sending || item.qty <= 1}
                    onClick={() => removeToCart(item)}
                  >
                    −
                  </button>

                  <span>{item.qty}</span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={
                      sending ||
                      item.qty >= cartLimit(item)
                    }
                    onClick={() => addToCart(item)}
                  >
                    +
                  </button>

                </div>


                {/* Product Total */}

                <strong className="ffc-item-total">

                  {money(item.price * item.qty)}

                </strong>

              </div>

            ))}


            {/* Checkout Form */}

            {checkout && (

              <form
                ref={formRef}
                className="ffc-checkout"
                onSubmit={submitOrder}
              >

                <h2>Delivery Details</h2>

                <p>
                  Enter your delivery information.
                </p>

                {error && (

                  <p
                    className="ffc-error"
                    role="alert"
                  >
                    {error}
                  </p>

                )}


                <label htmlFor="ffc-name">
                  Full Name
                </label>

                <input
                  id="ffc-name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={details.name}
                  onChange={updateDetails}
                  maxLength={100}
                  disabled={sending}
                  required
                />


                <label htmlFor="ffc-email">
                  Email Address
                </label>

                <input
                  id="ffc-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={customer?.email || details.email}
                  readOnly={Boolean(customer)}
                  onChange={updateDetails}
                  maxLength={254}
                  disabled={sending}
                  required
                />


                <label htmlFor="ffc-address">
                  Delivery Address
                </label>

                <textarea
                  id="ffc-address"
                  name="address"
                  rows={4}
                  placeholder="House number, street, city, state and PIN code"
                  value={details.address}
                  onChange={updateDetails}
                  minLength={8}
                  maxLength={500}
                  disabled={sending}
                  required
                />


                <div className="ffc-payment">

                  <strong>
                    Cash on Delivery
                  </strong>

                  <span>
                    Pay when your order arrives.
                  </span>

                </div>


                <div className="ffc-actions">

                  <button
                    type="submit"
                    className="ffc-primary"
                    disabled={sending}
                  >

                    {sending
                      ? "PLACING ORDER..."
                      : "PLACE ORDER"}

                  </button>

                  <button
                    type="button"
                    className="ffc-secondary"
                    disabled={sending}
                    onClick={() => setCheckout(false)}
                  >

                    Cancel

                  </button>

                </div>

              </form>

            )}

          </div>


          {/* Order Summary */}

          <div className="ffc-summary">

            <h2>
              Order Summary
            </h2>
            {!customer && !accountLoading && (
              <p style={{ fontSize: "14px", marginBottom: "16px" }}>
                <Link to="/login" state={{ from: "/cart" }} style={{ textDecoration: "underline" }}>Sign in</Link> to save this order to your account and track it later. Guest checkout is also available.
              </p>
            )}

            <div className="ffc-summary-line">

              <span>Subtotal</span>

              <span>{money(subtotal)}</span>

            </div>

            <div className="ffc-summary-line">

              <span>Shipping Fee</span>

              <span>{money(shipping)}</span>

            </div>

            <div className="ffc-summary-total">

              <span>Total</span>

              <strong>{money(total)}</strong>

            </div>

            <button
              type="button"
              className="ffc-primary"
              disabled={sending || accountLoading}
              onClick={openCheckout}
            >

              PROCEED TO CHECKOUT →

            </button>

            <div className="ffc-summary-note">

              Cash on Delivery Available

            </div>

          </div>

        </div>

      )}

    </div>

  );
}
