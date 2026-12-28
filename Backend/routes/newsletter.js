const express=require("express");
const {rateLimit}=require("express-rate-limit");
const {requireAdmin}=require("../middleware/admin");
const newsletter=require("../services/newsletter");
const router=express.Router();
router.use((req,res,next)=>{res.set("Cache-Control","no-store");res.set("Referrer-Policy","no-referrer");next();});
const limit=rateLimit({windowMs:15*60*1000,limit:10,message:{message:"Too many requests. Try again later."}});
router.post("/subscribe",limit,async(req,res)=>{
  if(req.body?.consent!==true)return res.status(400).json({message:"Please agree to receive collection emails."});
  await newsletter.subscribe(req.body.email);
  res.status(202).json({message:"If confirmation is needed, check your inbox to confirm your subscription."});
});
// GET only shows a form, so email link scanners cannot activate or unsubscribe automatically.
const page=(title,body)=>`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Forever Newsletter</title></head><body style="margin:0;background:#f6f3ef;font-family:Arial,sans-serif;color:#282524"><main style="max-width:460px;margin:15vh auto;padding:30px;background:white;text-align:center;border:1px solid #ddd"><strong style="letter-spacing:2px">FOREVER</strong><h1 style="font:normal 27px Georgia,serif">${title}</h1>${body}</main></body></html>`;
const form=(kind,token,label)=>`<form method="post" action="/api/newsletter/${kind}"><input type="hidden" name="token" value="${token}"><button style="padding:12px 20px;border:0;background:#292522;color:white;cursor:pointer" type="submit">${label}</button></form>`;
router.get("/confirm",(req,res)=>{
  if(!newsletter.canConfirm(req.query.token))return res.status(400).type("html").send(page("Link expired or invalid","<p>Please sign up again on Forever.</p>"));
  res.type("html").send(page("Confirm your subscription",form("confirm",req.query.token,"CONFIRM")));
});
router.post("/confirm",express.urlencoded({extended:false,limit:"2kb"}),async(req,res)=>{
  const ok=await newsletter.confirm(req.body?.token);
  res.status(ok?200:400).type("html").send(page(ok?"You're subscribed!":"Link expired or invalid",ok?"<p>You'll receive our new collection updates.</p>":"<p>Please sign up again.</p>"));
});
router.get("/unsubscribe",(req,res)=>{
  if(!newsletter.canUnsubscribe(req.query.token))return res.status(400).type("html").send(page("Link expired or already unsubscribed","<p>No change made.</p>"));
  res.type("html").send(page("Unsubscribe from Forever",form("unsubscribe",req.query.token,"UNSUBSCRIBE")));
});
router.post("/unsubscribe",express.urlencoded({extended:false,limit:"2kb"}),async(req,res)=>{
  const ok=await newsletter.unsubscribe(req.body?.token);
  res.status(ok?200:400).type("html").send(page(ok?"You've unsubscribed":"Link expired or invalid",ok?"<p>You won't receive future collection updates.</p>":"<p>No change made.</p>"));
});
router.get("/stats",requireAdmin,(req,res)=>res.json(newsletter.stats()));
module.exports=router;
