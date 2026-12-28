const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const store = require("../data/store");
const templates = require("../templates/newsletterTemplate");
const token = () => crypto.randomBytes(32).toString("hex");
const digest = value => crypto.createHash("sha256").update(value).digest("hex");
const iso = () => new Date().toISOString();
const fail = (message,status=400) => Object.assign(new Error(message),{status});
const emptyState = () => ({subscribers:[],pending:[],campaign:null,history:[]});
// Preview subscriptions and campaigns never become real SMTP recipients.
const stateOf = state => ((state.newsletter ||= {})[scope] ||= emptyState());
const readState = () => store.read().newsletter?.[scope];
const normalize = value => typeof value === "string" ? value.trim().toLowerCase() : "";
const validEmail = email => email.length<=254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email);
const minutes = Math.max(1, Math.min(1440, Number(process.env.NEWSLETTER_BATCH_MINUTES) || 15));
const mode = process.env.NEWSLETTER_MODE || "off"; // off | preview | smtp
const scope = mode==="preview" ? "preview" : "live";
const testEmail = normalize(process.env.NEWSLETTER_TEST_EMAIL);
const storeUrl = (process.env.NEWSLETTER_STORE_URL || "http://localhost:3000").replace(/\/+$/,"");
const apiUrl = (process.env.NEWSLETTER_API_URL || "http://localhost:5000").replace(/\/+$/,"");
const sender = normalize(process.env.NEWSLETTER_EMAIL_USER);
const smtpPassword = process.env.NEWSLETTER_EMAIL_PASS || "";
const smtpReady = validEmail(sender) && !!smtpPassword;
function baseValid(value) {
  try {
    const u=new URL(value);
    return !u.username && !u.password && !u.search && !u.hash && u.pathname==="/" &&
      (u.protocol==="https:" || ((mode==="preview" || testEmail) && u.protocol==="http:" && ["localhost","127.0.0.1"].includes(u.hostname)));
  } catch {return false;}
}
function ready() {
  return ["preview","smtp"].includes(mode) && baseValid(storeUrl) && baseValid(apiUrl) &&
    (mode==="preview" || smtpReady) && (!testEmail || validEmail(testEmail));
}
let transport;
const previewDirectory=path.join(__dirname,"../newsletter-previews");
async function send(to, message, unsubscribeUrl) {
  if (!ready()) throw fail("Newsletter is not configured yet.",503);
  if (mode==="smtp" && testEmail && to!==testEmail) throw fail("Newsletter test mode is restricted.",403);
  if (mode==="preview") {
    await fs.mkdir(previewDirectory,{recursive:true});
    // For local testing only. Files contain private confirmation/unsubscribe links.
    const file=path.join(previewDirectory,`${Date.now()}-${crypto.randomUUID()}.html`);
    await fs.writeFile(file,message.html,{mode:0o600});
    console.log("Newsletter preview written:",path.basename(file));
    return;
  }
  if (!transport) {
    // Installed with npm install nodemailer in Backend.
    transport=require("nodemailer").createTransport({
      service:"gmail",auth:{user:sender,pass:smtpPassword},
      connectionTimeout:12000,greetingTimeout:12000,socketTimeout:25000
    });
  }
  // In self-only localhost SMTP testing, include local logo and product photos
  // as CID attachments so a remote mail client need not fetch localhost.
  let html=message.html;
  const attachments=[];
  if(testEmail && new URL(apiUrl).protocol==="http:"){
    let bytes=0;
    const urls=[...new Set([...html.matchAll(/src="([^"]+)"/g)].map(match=>match[1]))];
    for(const url of urls){
      if(!url.startsWith(apiUrl+"/"))continue;
      const relative=url.slice(apiUrl.length);
      const match=relative.match(/^\/(img|uploads)\/([\w.-]+)$/);
      if(!match)continue;
      const dir=match[1]==="img"?path.join(__dirname,"../../myapp/public/img"):path.join(__dirname,"../uploads");
      try {
        const stat=await fs.stat(path.join(dir,match[2]));
        if(!stat.isFile() || bytes+stat.size>8*1024*1024)continue;
        const content=await fs.readFile(path.join(dir,match[2]));
        const cid=crypto.randomUUID()+"@forever.local";
        attachments.push({filename:match[2],content,cid});
        bytes+=content.length;
        html=html.split('src="'+url+'"').join('src="cid:'+cid+'"');
      } catch { /* alt text remains if the local image is unavailable */ }
    }
  }
  const result=await transport.sendMail({
    from:{name:"Forever",address:sender},to,subject:message.subject,html,text:message.text,attachments,
    ...(unsubscribeUrl ? {headers:{"List-Unsubscribe":"<"+unsubscribeUrl+">"}} : {})
  });
  if (!result.accepted?.length) throw new Error("SMTP did not accept the message.");
}
const confirmUrl = value => apiUrl+"/api/newsletter/confirm?token="+encodeURIComponent(value);
const unsubscribeUrl = value => apiUrl+"/api/newsletter/unsubscribe?token="+encodeURIComponent(value);
const logo = () => apiUrl+"/img/download.png";
function imageUrl(value) {
  if (typeof value !== "string") return "";
  if (/^\/(img|uploads)\/[\w.-]+$/.test(value)) return apiUrl+value;
  try { const u=new URL(value); return u.protocol==="https:"&&!u.username&&!u.password?u.href:""; } catch {return "";}
}
function enqueueProduct(state, product) {
  if (!ready()) return; // Installation/off mode must not send old catalogue.
  const ns=stateOf(state);
  ns.pending.push({id:product.id,queuedAt:iso()});
}
async function subscribe(rawEmail) {
  const email=normalize(rawEmail);
  if (!validEmail(email)) throw fail("Enter a valid email address.");
  if (!ready()) throw fail("Newsletter is not configured yet. Please try again later.",503);
  if (mode==="smtp" && testEmail && email!==testEmail) throw fail("Newsletter is currently in test mode.",503);
  const confirmationToken=token();
  const request=await store.mutate(state=>{
    const ns=stateOf(state);
    let subscriber=ns.subscribers.find(s=>s.email===email);
    if (subscriber?.status==="active") return null;
    if (subscriber?.status==="pending" && Date.now()-Date.parse(subscriber.requestedAt)<10*60*1000) return null;
    if (!subscriber) {
      subscriber={id:crypto.randomUUID(),email,unsubscribeToken:token()};
      ns.subscribers.push(subscriber);
    }
    Object.assign(subscriber,{status:"pending",confirmHash:digest(confirmationToken),requestedAt:iso(),
      confirmExpires:Date.now()+24*60*60*1000});
    return {id:subscriber.id};
  });
  if(request){
    try { await send(email,templates.confirmation({logo:logo(),confirmUrl:confirmUrl(confirmationToken)})); }
    catch(error) {
      await store.mutate(state=>{
        const s=stateOf(state).subscribers.find(s=>s.id===request.id);
        if(s?.confirmHash===digest(confirmationToken)){s.requestedAt=null;s.confirmExpires=0;}
      });
      console.error("Newsletter confirmation delivery failed:",error.code||"delivery error");
      throw fail("Could not send the confirmation email. Please try again later.",503);
    }
  }
}
function tokenValid(value) {return typeof value==="string" && /^[a-f0-9]{64}$/.test(value);}
function canConfirm(value) {
  return tokenValid(value) && readState()?.subscribers.some(s=>s.status==="pending" && s.confirmHash===digest(value) && s.confirmExpires>Date.now());
}
async function confirm(value) {
  if(!tokenValid(value)) return false;
  return store.mutate(state=>{
    const s=stateOf(state).subscribers.find(s=>s.status==="pending" && s.confirmHash===digest(value) && s.confirmExpires>Date.now());
    if(!s)return false;
    Object.assign(s,{status:"active",confirmedAt:iso(),unsubscribeToken:token(),confirmHash:null,confirmExpires:0});
    return true;
  });
}
function canUnsubscribe(value) {
  return tokenValid(value) && readState()?.subscribers.some(s=>s.unsubscribeToken===value && s.status==="active");
}
async function unsubscribe(value) {
  if(!tokenValid(value)) return false;
  return store.mutate(state=>{
    const s=stateOf(state).subscribers.find(s=>s.unsubscribeToken===value && s.status==="active");
    if(!s)return false;
    Object.assign(s,{status:"unsubscribed",unsubscribedAt:iso(),confirmHash:null,confirmExpires:0});
    return true;
  });
}
let running=false, interval;
async function tick() {
  if(running || !ready())return;
  running=true;
  try {
    // Persist the campaign before sending, including individual delivery state.
    const current=readState();
    if(!current?.campaign){
      if(!current?.pending.length || Date.now()-Date.parse(current.pending[0].queuedAt)<minutes*60000)return;
      await store.mutate(state=>{
        const ns=stateOf(state);
        if(ns.campaign || !ns.pending.length)return;
        const ids=new Set(ns.pending.map(p=>p.id));
        const products=state.products.filter(p=>ids.has(p.id));
        ns.pending=[];
        const recipients=ns.subscribers.filter(s=>s.status==="active" && (mode!=="smtp" || !testEmail || s.email===testEmail))
          .map(s=>({id:s.id,status:"pending"}));
        if(products.length && recipients.length) ns.campaign={id:crypto.randomUUID(),createdAt:iso(),products,recipients};
      });
    }
    for(let i=0;i<10;i++){
      const ns=readState(), campaign=ns?.campaign;
      if(!campaign)break;
      const next=campaign.recipients.find(r=>r.status==="pending");
      if(!next){
        const counts=campaign.recipients.reduce((acc,r)=>(acc[r.status]=(acc[r.status]||0)+1,acc),{});
        await store.mutate(state=>{
          const n=stateOf(state);
          if(n.campaign?.id!==campaign.id)return;
          n.history=[{id:campaign.id,date:iso(),products:campaign.products.length,...counts},...n.history].slice(0,30);
          n.campaign=null;
        });
        break;
      }
      const subscriber=ns.subscribers.find(s=>s.id===next.id);
      const eligible=subscriber?.status==="active" && (mode!=="smtp" || !testEmail || subscriber.email===testEmail);
      await store.mutate(state=>{
        const live=stateOf(state).campaign?.recipients.find(r=>r.id===next.id);
        if(live)live.status=eligible?"sending":"skipped";
      });
      if(!eligible)continue;
      let delivered=false, skipped=false;
      try {
        // Recheck consent immediately before delivery.
        const fresh=readState().subscribers.find(s=>s.id===next.id);
        if(fresh?.status!=="active"){skipped=true;}
        else {
          const url=unsubscribeUrl(fresh.unsubscribeToken);
          await send(fresh.email,templates.collection({logo:logo(),products:campaign.products,storeUrl,imageUrl,unsubscribeUrl:url}),url);
          delivered=true;
        }
      } catch(error){console.error("Newsletter delivery failed:",error.code||"delivery error");}
      await store.mutate(state=>{
        const live=stateOf(state).campaign?.recipients.find(r=>r.id===next.id);
        if(live)live.status=skipped?"skipped":delivered?"sent":"failed";
      });
    }
  } finally {running=false;}
}
async function start(){
  if(!ready()){console.log("Newsletter off or not configured. See NEWSLETTER-SETUP.txt.");return;}
  // Interrupted SMTP attempts can have an unknown outcome. Don't resend blindly.
  if(readState()?.campaign?.recipients.some(r=>r.status==="sending")){
    await store.mutate(state=>{for(const r of stateOf(state).campaign.recipients) if(r.status==="sending")r.status="unknown";});
  }
  console.log("Newsletter mode:",mode,"| batch:",minutes,"minutes");
  interval=setInterval(()=>tick().catch(e=>console.error("Newsletter worker:",e.code||"internal error")),15000);
  interval.unref();
  tick().catch(e=>console.error("Newsletter worker:",e.code||"internal error"));
}
function stats(){
  const ns=readState()||emptyState();
  return {mode,ready:ready(),active:ns.subscribers.filter(s=>s.status==="active").length,pendingConfirmation:ns.subscribers.filter(s=>s.status==="pending").length,queuedProducts:ns.pending.length,history:ns.history};
}
module.exports={ready,enqueueProduct,subscribe,confirm,canConfirm,unsubscribe,canUnsubscribe,start,tick,stats};
