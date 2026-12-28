const crypto = require("node:crypto");
const sessions = new Map();
const email = (process.env.ADMIN_EMAIL || "admin@forever.local").trim().toLowerCase();
const configuredPassword = process.env.ADMIN_PASSWORD;
const password = configuredPassword || crypto.randomBytes(12).toString("base64url");
if (process.env.NODE_ENV === "production" && (!configuredPassword || password.length < 12 || !process.env.MONGO_URI)) {
  throw new Error("Production requires MONGO_URI and ADMIN_PASSWORD of at least 12 characters.");
}
if (!configuredPassword) console.log("Temporary local admin login:", email, "| password:", password);
function same(a,b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x,y);
}
function login(req,res) {
  const {email:inputEmail,password:inputPassword} = req.body || {};
  if (typeof inputEmail !== "string" || typeof inputPassword !== "string" ||
      !same(inputEmail.trim().toLowerCase(),email) || !same(inputPassword,password)) {
    return res.status(401).json({message:"Incorrect email or password."});
  }
  for (const [token,session] of sessions) if (session.expires < Date.now()) sessions.delete(token);
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token,{email,expires:Date.now()+8*60*60*1000});
  return res.json({token,email});
}
function requireAdmin(req,res,next) {
  const token = (req.headers.authorization || "").replace(/^Bearer /,"");
  const session = sessions.get(token);
  if (!session || session.expires < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({message:"Please sign in as admin."});
  }
  req.admin = session; req.token = token; next();
}
function logout(req,res) { sessions.delete(req.token); res.json({success:true}); }
module.exports = {login,requireAdmin,logout};
