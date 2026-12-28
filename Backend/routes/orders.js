const express=require("express");
const crypto=require("node:crypto");
const store=require("../data/store");
const {requireAdmin}=require("../middleware/admin");
const {optionalCustomer,requireCustomer}=require("../middleware/customer");
const {rateLimit}=require("express-rate-limit");
const router=express.Router();
const transitions={Pending:["Confirmed","Cancelled"],Confirmed:["Shipped","Cancelled"],Shipped:["Delivered"],Delivered:[],Cancelled:[]};
function fail(message,status=400){const error=new Error(message);error.status=status;throw error;}
router.post("/",rateLimit({windowMs:15*60*1000,limit:20}),optionalCustomer,async(req,res)=>{
  const {name,email:submittedEmail,address,items,requireAccount}=req.body||{};
  if (!req.customer && (requireAccount===true || req.customerSessionExpired)) fail("Your session has expired. Please sign in again.",401);
  const email=req.customer?.email || submittedEmail;
  if(typeof name!=="string"||!name.trim()||name.length>100||typeof email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof address!=="string"||address.trim().length<8||address.length>500)fail("Enter a valid name, email and delivery address.");
  if(!Array.isArray(items)||!items.length||items.length>50)fail("Your cart is empty or too large.");
  const order=await store.mutate(s=>{
    const quantities=new Map();
    for(const item of items){
      const id=Number(item.id),qty=item.qty;
      if(!Number.isSafeInteger(id)||!Number.isInteger(qty)||qty<1||qty>50)fail("Invalid cart quantity.");
      quantities.set(id,(quantities.get(id)||0)+qty);
    }
    const lines=[];
    for(const [id,qty] of quantities){
      const p=s.products.find(p=>p.id===id);
      if(!p)fail("A product in your cart is no longer available.");
      if(qty>50||(p.stock!==null&&p.stock<qty))fail("Not enough stock for "+p.name);
      lines.push({id:p.id,name:p.name,image:p.image,price:p.price,qty,tracked:p.stock!==null});
      if(p.stock!==null)p.stock-=qty;
    }
    const subtotal=Math.round(lines.reduce((sum,p)=>sum+p.price*p.qty,0)*100)/100;
    let orderId;
    do { orderId="ORD-"+crypto.randomUUID().slice(0,8).toUpperCase(); } while (s.orders.some(o=>o.id===orderId));
    const o={id:orderId,customerId:req.customer?.id || null,name:name.trim(),email:email.trim().toLowerCase(),address:address.trim(),items:lines,subtotal,shipping:10,total:Math.round((subtotal+10)*100)/100,status:"Pending",payment:"Cash on delivery",createdAt:new Date().toISOString()};
    s.orders.unshift(o);return o;
  });
  res.status(201).json({id:order.id,total:order.total,status:order.status,linkedToAccount:Boolean(order.customerId)});
});
// Only the authenticated owner can view customer order history or tracking.
router.get("/mine",requireCustomer,(req,res)=>{
  res.json(store.read().orders.filter(o=>o.customerId===req.customer.id));
});
router.get("/mine/:id",requireCustomer,(req,res)=>{
  const order=store.read().orders.find(o=>o.id===req.params.id && o.customerId===req.customer.id);
  if(!order) return res.status(404).json({message:"Order not found."});
  res.json(order);
});
router.get("/",requireAdmin,(req,res)=>res.json(store.read().orders));
router.patch("/:id",requireAdmin,async(req,res)=>{
  const o=await store.mutate(s=>{
    const order=s.orders.find(o=>o.id===req.params.id);
    if(!order)fail("Order not found.",404);
    const status=req.body?.status;
    if(!transitions[order.status].includes(status))fail("Invalid order status change.");
    if(status==="Cancelled"){
      for(const item of order.items){
        const p=s.products.find(p=>p.id===item.id);
        if(item.tracked&&p&&p.stock!==null)p.stock+=item.qty;
      }
    }
    order.status=status;order.updatedAt=new Date().toISOString();return order;
  });res.json(o);
});
module.exports=router;
