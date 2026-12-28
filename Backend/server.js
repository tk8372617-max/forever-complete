const path=require("node:path");
require("dotenv").config({path:path.join(__dirname,".env")});
const express=require("express");
const cors=require("cors");
const {rateLimit}=require("express-rate-limit");
const store=require("./data/store");
const newsletter=require("./services/newsletter");
const {login,requireAdmin,logout}=require("./middleware/admin");
const app=express();
const allowed=(process.env.CORS_ORIGINS||"http://localhost:3000,http://localhost:5174,http://127.0.0.1:3000,http://127.0.0.1:5174").split(",").map(s=>s.trim());
app.use(cors({credentials:true,origin:(origin,done)=>done(null,!origin||allowed.includes(origin))}));
// Block cross-origin browser writes from sites outside the configured allowlist.
app.use((req,res,next)=>{
  const origin=req.get("origin");
  if (!["GET","HEAD","OPTIONS"].includes(req.method) && origin && !allowed.includes(origin) && !(["/api/newsletter/confirm","/api/newsletter/unsubscribe"].includes(req.path) && origin === (process.env.NEWSLETTER_API_URL||"http://localhost:5000").replace(/\/+$/,""))) {
    return res.status(403).json({message:"Origin not allowed."});
  }
  next();
});
app.use(express.json({limit:"64kb"}));
app.get("/",(req,res)=>res.json({message:"Forever API running",storage:store.mode()}));
app.post("/api/admin/login",rateLimit({windowMs:15*60*1000,limit:15,message:{message:"Too many login attempts. Try again later."}}),login);
app.get("/api/admin/me",requireAdmin,(req,res)=>res.json({email:req.admin.email,storage:store.mode()}));
app.post("/api/admin/logout",requireAdmin,logout);
app.use("/img",express.static(path.join(__dirname,"../myapp/public/img")));
app.use("/uploads",express.static(path.join(__dirname,"uploads"),{setHeaders:res=>res.setHeader("X-Content-Type-Options","nosniff")}));
app.use("/api/uploads",require("./routes/uploads"));
app.use("/api/products",require("./routes/products"));
app.use("/api/customer",require("./routes/customer"));
app.use("/api/orders",require("./routes/orders"));
app.use("/api/newsletter",require("./routes/newsletter"));
app.use((req,res)=>res.status(404).json({message:"API endpoint not found."}));
app.use((error,req,res,next)=>{
  if(!error.status||error.status>=500)console.error(error);
  res.status(error.status||500).json({message:error.status&&error.status<500?error.message:"Server error. Please try again."});
});
store.initialize().then(async()=>{await newsletter.start();return app.listen(process.env.PORT||5000,()=>console.log("Forever API at http://localhost:"+(process.env.PORT||5000)));}).catch(err=>{console.error("Startup failed:",err.message);process.exit(1);});
