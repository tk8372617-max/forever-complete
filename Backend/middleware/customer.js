const crypto = require("node:crypto");
const { promisify } = require("node:util");
const store = require("../data/store");

const scrypt = promisify(crypto.scrypt);
const sessions = new Map();
const cookieName = "forever_customer";
const sessionAge = 8 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
};
const dummySalt = crypto.randomBytes(16).toString("hex");

async function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = (await scrypt(password, salt, 64)).toString("hex");
  return { salt, hash };
}

async function verifyPassword(password, stored) {
  const { hash } = await hashPassword(password, stored?.salt || dummySalt);
  if (!stored || !/^[a-f0-9]{128}$/.test(stored.hash || "")) return false;
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(stored.hash, "hex"));
}

function publicCustomer(customer) {
  return {
    id: customer.id, name: customer.name, email: customer.email,
    createdAt: customer.createdAt,
  };
}

function readToken(req) {
  const value = (req.headers.cookie || "").split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(cookieName + "="));
  const token = value?.slice(cookieName.length + 1);
  return /^[a-f0-9]{64}$/.test(token || "") ? token : null;
}

function clearSession(req, res) {
  const token = readToken(req);
  if (token) sessions.delete(token);
  res.clearCookie(cookieName, cookieOptions);
}

function startSession(req, res, customer) {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expires <= now) sessions.delete(token);
  }
  const oldToken = readToken(req);
  if (oldToken) sessions.delete(oldToken);
  // Limit each account's active sessions, without touching admin sessions.
  const owned = [...sessions].filter(([, session]) => session.customerId === customer.id);
  while (owned.length >= 5) sessions.delete(owned.shift()[0]);
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { customerId: customer.id, expires: now + sessionAge });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionAge });
}

function optionalCustomer(req, res, next) {
  const token = readToken(req);
  const session = token && sessions.get(token);
  if (token && (!session || session.expires <= Date.now())) {
    clearSession(req, res);
    req.customerSessionExpired = true;
  } else if (session) {
    const customer = store.read().customers.find(c => c.id === session.customerId);
    if (customer) req.customer = publicCustomer(customer);
    else { clearSession(req, res); req.customerSessionExpired = true; }
  }
  next();
}

function requireCustomer(req, res, next) {
  optionalCustomer(req, res, () => {
    res.set("Cache-Control", "no-store");
    if (!req.customer) return res.status(401).json({ message: "Please sign in to your account." });
    next();
  });
}

module.exports = {
  hashPassword, verifyPassword, publicCustomer,
  startSession, clearSession, optionalCustomer, requireCustomer,
};
