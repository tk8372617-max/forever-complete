import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useCustomer } from "./CustomerContext";
import "./CustomerAccount.css";

export default function Loginpage({ register = false }) {
  const { customer, loading, authenticate } = useCustomer();
  const { state } = useLocation();
  const candidate = state?.from;
  // Only allow navigation to known storefront account/cart routes.
  const destination = typeof candidate === "string" &&
    /^\/(cart|account(?:\/orders)?|track-order)(?:\?[^#]*)?$/.test(candidate)
    ? candidate : "/account";
  const [details, setDetails] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const change = e => {
    const { name, value } = e.target;
    setDetails(previous => ({ ...previous, [name]: value }));
    setError("");
  };

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await authenticate(details, register);
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="fca-shell fca-message">Checking your account…</div>;
  if (customer) return <Navigate to={destination} replace />;

  return (
    <main className="fca-shell fca-auth">
      <div className="fca-auth-image">
        <img src="/img/hero_img.png" alt="Forever fashion collection" />
      </div>
      <section className="fca-auth-copy">
        <Link to="/" className="fca-back">← Back to shopping</Link>
        <h1>{register ? "Create your account" : "Welcome back"}</h1>
        <p>{register ? "Create a Forever account to view and track your orders." : "Sign in to view your Forever account and orders."}</p>
        <form className="fca-form" onSubmit={submit}>
          {error && <p className="fca-error" role="alert">{error}</p>}
          {register && <>
            <label htmlFor="customer-name">Full name</label>
            <input id="customer-name" name="name" autoComplete="name" placeholder="Your name" minLength={2} maxLength={100} value={details.name} onChange={change} disabled={busy} required />
          </>}
          <label htmlFor="customer-email">Email address</label>
          <input id="customer-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} value={details.email} onChange={change} disabled={busy} required />
          <label htmlFor="customer-password">Password</label>
          <div className="fca-password">
            <input id="customer-password" name="password" type={showPassword ? "text" : "password"} autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "At least 8 characters" : "Your password"} minLength={register ? 8 : undefined} maxLength={128} value={details.password} onChange={change} disabled={busy} required />
            <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
          </div>
          <button type="submit" className="fca-primary" disabled={busy}>
            {busy ? "Please wait…" : register ? "CREATE ACCOUNT" : "SIGN IN"}
          </button>
        </form>
        <p className="fca-auth-switch">
          {register ? "Already have an account? " : "New to Forever? "}
          <Link to={register ? "/login" : "/register"} state={{ from: destination }}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
