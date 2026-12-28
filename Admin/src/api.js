export const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/,"");
export const STOREFRONT = import.meta.env.VITE_STOREFRONT_URL || "http://localhost:3000";
export const imageUrl = image => image?.startsWith("/") ? API+image : image;
export const money = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n||0);
export const categories=["Men","Women","Kids"];
export const types=["Topwear","Bottomwear","Winterwear"];
export async function request(path, options={}) {
  const token=sessionStorage.getItem("forever-admin-token");
  const headers={...options.headers};
  if(options.body && !(options.body instanceof Blob))headers["Content-Type"]="application/json";
  if(token)headers.Authorization="Bearer "+token;
  const response=await fetch(API+path,{...options,headers,body:options.body instanceof Blob ? options.body : options.body ? JSON.stringify(options.body) : undefined});
  const data=await response.json();
  if(!response.ok){
    if(response.status===401&&path!=="/api/admin/login"){sessionStorage.removeItem("forever-admin-token");window.dispatchEvent(new Event("admin-expired"));}
    throw new Error(data.message||"Request failed.");
  }
  return data;
}
