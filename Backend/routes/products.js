const express = require("express");
const store = require("../data/store");
const {requireAdmin} = require("../middleware/admin");
const router = express.Router();
const {enqueueProduct}=require("../services/newsletter");
const categories = ["Men","Women","Kids"];
const types = ["Topwear","Bottomwear","Winterwear"];
const sizes = ["S","M","L","XL","XXL"];
function fail(message,status=400) { const error = new Error(message); error.status=status; throw error; }
function validate(body) {
  const {name,price,image,category,type,stock,description="",sizes:chosen=[]} = body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 160) fail("Enter a valid product name.");
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0 || price > 100000) fail("Enter a valid price.");
  if (!categories.includes(category) || !types.includes(type)) fail("Select a category and type.");
  if (typeof image !== "string" || !/^(https?:\/\/[^\s]+|\/img\/[\w.-]+|\/uploads\/[\w.-]+)$/.test(image) || image.length > 1500) fail("Enter an HTTP(S) image URL or a valid product image path.");
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 100000)) fail("Stock must be a nonnegative whole number, or untracked.");
  if (typeof description !== "string" || description.length > 2000 || !Array.isArray(chosen) || chosen.some(s => !sizes.includes(s))) fail("Invalid description or sizes.");
  return {name:name.trim(),price:Math.round(price*100)/100,image,category,type,stock,description:description.trim(),sizes:[...new Set(chosen)]};
}
router.get("/",(req,res)=>res.json(store.read().products));
router.get("/:id",(req,res)=> {
  const p=store.read().products.find(p=>p.id===Number(req.params.id));
  if (!p) return res.status(404).json({message:"Product not found."});
  res.json(p);
});
router.post("/",requireAdmin,async(req,res)=>{
  const fields=validate(req.body);
  const result=await store.mutate(s=>{
    let id=Date.now();
    while(s.products.some(p=>p.id===id)) id++;
    const p={id,...fields,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    s.products.unshift(p);enqueueProduct(s,p);return p;
  });
  res.status(201).json(result);
});
router.put("/:id",requireAdmin,async(req,res)=>{
  const fields=validate(req.body);
  const p=await store.mutate(s=>{
    const index=s.products.findIndex(p=>p.id===Number(req.params.id));
    if(index<0) fail("Product not found.",404);
    return s.products[index]={...s.products[index],...fields,updatedAt:new Date().toISOString()};
  });res.json(p);
});
router.delete("/:id",requireAdmin,async(req,res)=>{
  await store.mutate(s=>{
    const index=s.products.findIndex(p=>p.id===Number(req.params.id));
    if(index<0) fail("Product not found.",404);
    s.products.splice(index,1);
  });res.json({success:true});
});
module.exports=router;
