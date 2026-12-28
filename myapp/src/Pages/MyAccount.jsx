import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useCustomer } from "../Components/CustomerContext";
import { loadMyOrders, resolveImage } from "../api";
import "../Components/CustomerAccount.css";

const stages = ["Pending", "Confirmed", "Shipped", "Delivered"];
const stageLabels = ["Order placed", "Confirmed", "Shipped", "Delivered"];
const money = value => "$" + Number(value).toFixed(2);
const date = value => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? "—" : parsed.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

function Status({ value }) {
  const known = [...stages, "Cancelled"].includes(value) ? value : "Unknown";
  return <span className={"fca-status fca-status-" + known.toLowerCase()}>{known}</span>;
}

function useOrders(poll) {
  const { refresh: refreshSession } = useCustomer();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const request = useRef(0);

  const reload = useCallback(async () => {
    const version = ++request.current;
    setBusy(true);
    try {
      const result = await loadMyOrders();
      if (request.current === version) {
        setOrders(result);
        setError("");
      }
    } catch (err) {
      if (request.current === version) {
        setError(err.message || "Unable to load orders.");
        if (err.status === 401) refreshSession();
      }
    } finally {
      if (request.current === version) setBusy(false);
    }
  }, [refreshSession]);

  useEffect(() => {
    reload();
    const timer = poll ? setInterval(reload, 30000) : null;
    const requestVersion = request;
    return () => {
      requestVersion.current++;
      if (timer) clearInterval(timer);
    };
  }, [reload, poll]);

  return { orders, error, busy, reload };
}

function OrderCard({ order, showTrack = true }) {
  return (
    <article className="fca-order">
      <div className="fca-order-head">
        <div>
          <h3>{order.id}</h3>
          <p>Placed {date(order.createdAt)}</p>
        </div>
        <Status value={order.status} />
      </div>
      <div className="fca-lines">
        {order.items.map((item, index) => (
          <div className="fca-order-line" key={item.id + "-" + index}>
            <div className="fca-order-img">
              {item.image && <img src={resolveImage(item.image)} alt="" />}
            </div>
            <div><strong>{item.name}</strong><p>Qty: {item.qty} · {money(item.price)} each</p></div>
            <b>{money(item.qty * item.price)}</b>
          </div>
        ))}
      </div>
      <div className="fca-order-bottom">
        <div><small>Total including shipping</small><strong>{money(order.total)}</strong></div>
        {showTrack && <Link className="fca-secondary" to={"/track-order?order=" + encodeURIComponent(order.id)}>Track order →</Link>}
      </div>
    </article>
  );
}

function EmptyOrders() {
  return <div className="fca-empty"><h3>No orders yet</h3><p>Orders placed while signed in will appear here.</p><Link className="fca-primary" to="/collection">EXPLORE COLLECTIONS</Link></div>;
}

function AccountOverview({ customer, orders }) {
  const active = orders.filter(order => ["Pending", "Confirmed", "Shipped"].includes(order.status)).length;
  const delivered = orders.filter(order => order.status === "Delivered").length;
  return (
    <>
      <div className="fca-page-head"><h1>Welcome, {customer.name}</h1><p>Manage your Forever account and orders.</p></div>
      <div className="fca-stats">
        <Link to="/account/orders"><span>Total orders</span><strong>{orders.length}</strong></Link>
        <Link to="/account/orders"><span>In progress</span><strong>{active}</strong></Link>
        <Link to="/account/orders"><span>Delivered</span><strong>{delivered}</strong></Link>
      </div>
      <section className="fca-profile">
        <div className="fca-section-head"><h2>Profile details</h2></div>
        <dl><div><dt>Full name</dt><dd>{customer.name}</dd></div><div><dt>Email address</dt><dd>{customer.email}</dd></div><div><dt>Member since</dt><dd>{date(customer.createdAt)}</dd></div></dl>
      </section>
      <div className="fca-section-head"><h2>Recent orders</h2><Link to="/account/orders">View all orders →</Link></div>
      {orders.length ? orders.slice(0, 2).map(order => <OrderCard key={order.id} order={order} />) : <EmptyOrders />}
    </>
  );
}

function MyOrders({ orders }) {
  return (
    <>
      <div className="fca-page-head"><h1>My orders</h1><p>{orders.length} {orders.length === 1 ? "order" : "orders"} in your history.</p></div>
      {orders.length ? orders.map(order => <OrderCard key={order.id} order={order} />) : <EmptyOrders />}
    </>
  );
}

function TrackOrder({ orders }) {
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("order") || orders[0]?.id || "";
  const selected = orders.find(order => order.id === selectedId);
  const step = selected ? stages.indexOf(selected.status) : -1;
  return (
    <>
      <div className="fca-page-head"><h1>Track your order</h1><p>Order status updates come directly from the store.</p></div>
      {!orders.length ? <EmptyOrders /> : (
        <>
          <label className="fca-track-label" htmlFor="track-order">Select your order</label>
          <select id="track-order" className="fca-select" value={selected ? selectedId : ""} onChange={e => setParams({ order: e.target.value })}>
            {!selected && <option value="" disabled>Order not found — choose an order</option>}
            {orders.map(order => <option key={order.id} value={order.id}>{order.id} · {date(order.createdAt)} · {order.status}</option>)}
          </select>

          {selected ? (
            <>
              <section className="fca-track">
                <div className="fca-track-head">
                  <div><h2>{selected.id}</h2><p>Last updated {date(selected.updatedAt || selected.createdAt)}</p></div>
                  <Status value={selected.status} />
                </div>
                {selected.status === "Cancelled" ? <p className="fca-cancelled">This order has been cancelled. Contact the store for help.</p> : (
                  <ol className="fca-steps" aria-label="Order progress">
                    {stages.map((stage, index) => (
                      <li key={stage} className={index <= step ? "is-complete" : ""} aria-current={index === step ? "step" : undefined}>
                        <div className="fca-step-circle" aria-hidden="true">{index <= step ? "✓" : index + 1}</div>
                        <div><strong>{stageLabels[index]}</strong><span>{index === step ? "Current status" : index < step ? "Complete" : "Awaiting update"}</span></div>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="fca-delivery">
                  <div><h3>Delivery address</h3><p>{selected.name}</p><p>{selected.address}</p></div>
                  <div><h3>Payment</h3><p>{selected.payment}</p><p>{money(selected.total)}</p></div>
                </div>
              </section>
              <OrderCard order={selected} showTrack={false} />
            </>
          ) : <p className="fca-error" role="alert">This order is not available in your account.</p>}
        </>
      )}
    </>
  );
}

function AccountContent({ page, customer }) {
  const { logout } = useCustomer();
  const navigate = useNavigate();
  const { orders, error, busy, reload } = useOrders(page === "tracking");
  const [logoutError, setLogoutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    setLogoutError("");
    try { await logout(); navigate("/login", { replace: true }); }
    catch (err) { setLogoutError(err.message || "Unable to sign out."); }
    finally { setSigningOut(false); }
  }

  return (
    <main className="fca-shell">
      <div className="fca-breadcrumb"><Link to="/">Home</Link> / My account</div>
      <div className="fca-dashboard">
        <aside className="fca-sidebar">
          <div className="fca-member">
            <div className="fca-avatar" aria-hidden="true">{customer.name.slice(0, 1).toUpperCase()}</div>
            <div><strong>{customer.name}</strong><small>{customer.email}</small></div>
          </div>
          <nav aria-label="Account navigation">
            <NavLink to="/account" end>Overview</NavLink>
            <NavLink to="/account/orders">My orders</NavLink>
            <NavLink to="/track-order">Track your order</NavLink>
            <Link to="/wishlist">Wishlist</Link>
            <button type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
          </nav>
          {logoutError && <p className="fca-error" role="alert">{logoutError}</p>}
        </aside>
        <div className="fca-content">
          <div className="fca-refresh"><Link to="/collection">Continue shopping →</Link><button type="button" onClick={reload} disabled={busy}>{busy ? "Refreshing…" : "↻ Refresh orders"}</button></div>
          {error && <p className="fca-error" role="alert">{error}{orders && " Showing the last loaded orders."}</p>}
          {orders === null ? <div className="fca-message">{busy ? "Loading your orders…" : "Orders could not be loaded."}</div> :
            page === "tracking" ? <TrackOrder orders={orders} /> : page === "orders" ? <MyOrders orders={orders} /> : <AccountOverview customer={customer} orders={orders} />}
        </div>
      </div>
    </main>
  );
}

export default function MyAccount({ page = "overview" }) {
  const { customer, loading, sessionError, refresh } = useCustomer();
  const location = useLocation();
  if (loading) return <div className="fca-shell fca-message" role="status">Checking your account…</div>;
  if (sessionError) return <div className="fca-shell fca-message"><p role="alert">{sessionError}</p><button className="fca-primary" type="button" onClick={refresh}>Retry</button></div>;
  if (!customer) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  return <AccountContent key={customer.id} customer={customer} page={page} />;
}
