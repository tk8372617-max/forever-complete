const express = require("express");
const crypto = require("node:crypto");
const { rateLimit } = require("express-rate-limit");
const store = require("../data/store");
const {
  hashPassword, verifyPassword, publicCustomer,
  startSession, clearSession, requireCustomer,
} = require("../middleware/customer");

const router = express.Router();
router.use((req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 15,
  message: { message: "Too many attempts. Please try again in 15 minutes." },
});
const isEmail = value => typeof value === "string" && value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

router.post("/register", authLimit, async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 100 ||
      !isEmail(email) || typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Enter your name, a valid email, and a password of 8–128 characters." });
  }
  const normalized = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const customer = await store.mutate(state => {
    if (state.customers.some(c => c.email === normalized)) {
      const error = new Error("An account with this email already exists. Please sign in.");
      error.status = 409;
      throw error;
    }
    const record = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalized,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    state.customers.push(record);
    return record;
  });
  startSession(req, res, customer);
  res.status(201).json(publicCustomer(customer));
});

router.post("/login", authLimit, async (req, res) => {
  const { email, password } = req.body || {};
  if (!isEmail(email) || typeof password !== "string" || password.length > 128) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  const customer = store.read().customers.find(c => c.email === email.trim().toLowerCase());
  if (!(await verifyPassword(password, customer?.passwordHash))) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  startSession(req, res, customer);
  res.json(publicCustomer(customer));
});

router.get("/me", requireCustomer, (req, res) => res.json(req.customer));

router.post("/logout", (req, res) => {
  clearSession(req, res);
  res.json({ success: true });
});

module.exports = router;
