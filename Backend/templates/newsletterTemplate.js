const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
})[c]);
const button = (href, label) => `<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" bgcolor="#292522"><a href="${escape(href)}" style="display:block;padding:13px 23px;color:#fff;font:bold 12px Arial,sans-serif;letter-spacing:1px;text-decoration:none;">${escape(label)} &nbsp; →</a></td></tr></table>`;
function wrap({logo, heading, intro, action, content="", footer=""}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <style>table{border-collapse:collapse} @media(max-width:480px){.ff-card{display:block!important;width:100%!important;box-sizing:border-box}.ff-card img{height:auto!important}.ff-grid{padding-left:12px!important;padding-right:12px!important}.ff-hero{padding:26px 14px!important}}</style></head>
  <body style="margin:0;padding:0;background:#eeece9;color:#282524;font-family:Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:20px 8px;">
  <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#fff;border:1px solid #dedad5;">
  <tr><td align="center" style="padding:25px"><img src="${escape(logo)}" width="158" alt="Forever" style="max-width:75%;height:auto;display:block;border:0"></td></tr>
  <tr><td align="center" bgcolor="#252322" style="color:white;padding:10px;font-size:11px;letter-spacing:2px;">FOREVER COLLECTION UPDATES</td></tr>
  <tr><td class="ff-hero" align="center" bgcolor="#f5ebe4" style="padding:34px 26px;">
  <h1 style="font:normal 39px/1.14 Georgia,serif;color:#302720;margin:0 0 15px;">${escape(heading)}</h1>
  <p style="font:14px/22px Arial,sans-serif;color:#60554e;margin:0 0 20px;">${escape(intro)}</p>
  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td>${action}</td></tr></table>
  </td></tr>${content}
  <tr><td align="center" bgcolor="#f5f2ee" style="padding:23px;color:#665f58;font-size:12px;line-height:19px;">
  <img src="${escape(logo)}" width="105" alt="Forever" style="display:block;border:0;height:auto;margin:0 auto 13px;">${footer}
  </td></tr></table></td></tr></table></body></html>`;
}
function confirmation({logo, confirmUrl}) {
  return {
    subject:"Confirm your Forever newsletter subscription",
    html:wrap({logo,heading:"Welcome to Forever",intro:"Confirm your email to receive collection updates. If you did not request this, simply ignore this email.",action:button(confirmUrl,"CONFIRM SUBSCRIPTION"),footer:"This confirmation link expires in 24 hours."}),
    text:`Confirm your Forever subscription: ${confirmUrl}\nIf you didn't request this, ignore this email. Link expires in 24 hours.`
  };
}
function collection({logo, products, storeUrl, imageUrl, unsubscribeUrl}) {
  const cells=products.map(product=>{
    const productUrl=storeUrl+"/product/"+encodeURIComponent(String(product.id ?? product._id));
    const image=imageUrl(product.image);
    const price="$"+Number(product.price).toFixed(2);
    return `<td class="ff-card" width="50%" valign="top" style="width:50%;padding:0 6px 14px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5dfd9;">
      <tr><td bgcolor="#f0eeeb">${image ? `<a href="${escape(productUrl)}"><img src="${escape(image)}" width="254" alt="${escape(product.name)}" style="display:block;width:100%;height:auto;border:0;"></a>` : ""}</td></tr>
      <tr><td style="padding:15px 12px;"><p style="margin:0 0 7px;font:10px Arial;color:#8d6e5a;text-transform:uppercase;letter-spacing:1px;">${escape(product.category)}</p>
      <a href="${escape(productUrl)}" style="font:bold 14px/20px Arial;color:#282524;text-decoration:none;">${escape(product.name)}</a>
      <p style="font:bold 17px Arial;color:#7e543e;margin:10px 0 13px;">${escape(price)}</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="border:1px solid #292522;"><a href="${escape(productUrl)}" style="display:block;padding:11px 6px;font:bold 11px Arial;color:#292522;letter-spacing:.5px;text-decoration:none;">VIEW PRODUCT &nbsp; →</a></td></tr></table>
      </td></tr></table></td>`;
  });
  let rows="";
  for(let i=0;i<cells.length;i+=2) rows+="<tr>"+cells[i]+(cells[i+1]||'<td width="50%"></td>')+"</tr>";
  const url=storeUrl+"/collection?sort=newest";
  const count=products.length;
  const content=`<tr><td class="ff-grid" style="padding:25px 14px 0;"><p style="text-align:center;color:#996f56;font: bold 11px Arial;letter-spacing:1.5px;">${count} NEW ${count===1?"STYLE":"STYLES"}</p><h2 style="font:normal 27px Georgia,serif;text-align:center;margin:0 0 22px;">Meet the latest arrivals</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr><tr><td align="center" style="padding:10px 20px 28px;">${button(url,"EXPLORE FULL COLLECTION")}</td></tr>`;
  return {
    subject:"New arrivals just landed at Forever!",
    html:wrap({logo,heading:"Your next favourite look is here.",intro:"Hello, fashion lover! A fresh collection has arrived at Forever. Discover new styles for every day and every occasion.",action:button(url,"SHOP NEW ARRIVALS"),content,footer:`You're receiving this email because you confirmed your Forever collection subscription.<br><a href="${escape(unsubscribeUrl)}" style="color:#514942;text-decoration:underline;">Unsubscribe</a> &nbsp;·&nbsp; <a href="${escape(storeUrl+"/Contect")}" style="color:#514942;">Contact us</a>`}),
    text:`New arrivals at Forever!\n\n${products.map(p=>p.name+" — $"+Number(p.price).toFixed(2)+" — "+storeUrl+"/product/"+encodeURIComponent(String(p.id ?? p._id))).join("\n")}\n\nShop: ${url}\nUnsubscribe: ${unsubscribeUrl}`
  };
}
module.exports={confirmation,collection,escape};
