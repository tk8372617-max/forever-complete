import React, { useState } from "react";
import { API_URL } from "../api";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);

  async function handleSubscribe(event) {
    event.preventDefault();
    if (sending || !consent) return;
    setSending(true);
    setStatus("");
    setError(false);
    try {
      const response = await fetch(API_URL + "/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), consent }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not subscribe. Please try again.");
      setStatus(data.message || "Please check your email to confirm.");
      setEmail("");
      setConsent(false);
    } catch (err) {
      setStatus(err.message || "Connection failed. Please try again.");
      setError(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="boxofpolicyform">
      <h3>Stay updated with Forever</h3>
      <p className="boxofpolicyformp">Sign up for updates about our latest collections.</p>
      <form onSubmit={handleSubscribe}>
        <div className="boxofformeyes">
          <input
            className="boxofformeyesinput"
            type="email"
            name="email"
            id="newsletter-email"
            aria-label="Email address"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => { setEmail(e.target.value); setStatus(""); }}
            required
            maxLength={254}
            disabled={sending}
          />
          <button type="submit" className="boxofformeyesbutton" disabled={sending}>
            {sending ? "SENDING..." : "SUBSCRIBE"}
          </button>
        </div>
        <label style={{ display: "flex", gap: 8, alignItems: "flex-start", justifyContent: "center", fontSize: 12, margin: "12px auto", maxWidth: 620, padding: "0 10px", color: "#555" }}>
          <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} required disabled={sending} style={{ marginTop: 3, flexShrink: 0 }} />
          <span>I agree to receive collection emails from Forever. I can unsubscribe at any time.</span>
        </label>
      </form>
      {status && <p className="newsletter-status" role={error ? "alert" : "status"} style={{ color: error ? "#ab263c" : "#216a48", marginTop: 12 }}>{status}</p>}
    </div>
  );
}
