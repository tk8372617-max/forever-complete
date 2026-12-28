export const API_URL=(process.env.REACT_APP_API_URL||"http://localhost:5000").replace(/\/$/,"");
export const ADMIN_URL=process.env.REACT_APP_ADMIN_URL||"http://localhost:5174";
export const resolveImage=image=>image?.startsWith("/uploads/")?API_URL+image:image;
export async function loadProducts(){
  // Prefer the shared catalog; the original JSON is a read-only fallback if backend is offline.
  try{
    const r=await fetch(API_URL+"/api/products");
    if(!r.ok)throw new Error("Catalog API unavailable");
    return (await r.json()).map(p=>({...p,image:resolveImage(p.image)}));
  }catch(error){
    console.warn("Backend unavailable; showing bundled catalog.",error);
    const r=await fetch("/products.json");
    return r.json();
  }
}
// The browser receives an HttpOnly customer session cookie.
async function customerRequest(path, method = "GET", data) {
  const response = await fetch(API_URL + path, {
    method,
    credentials: "include",
    cache: "no-store",
    ...(data === undefined ? {} : {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || "Request failed. Please try again.");
    error.status = response.status;
    throw error;
  }
  return result;
}
export const registerCustomer = data => customerRequest("/api/customer/register", "POST", data);
export const loginCustomer = data => customerRequest("/api/customer/login", "POST", data);
export const getCustomer = () => customerRequest("/api/customer/me");
export const logoutCustomer = () => customerRequest("/api/customer/logout", "POST");
export const loadMyOrders = async () => {
  const orders = await customerRequest("/api/orders/mine");
  if (!Array.isArray(orders)) throw new Error("Invalid order data.");
  return orders;
};
export const loadMyOrder = id => customerRequest("/api/orders/mine/" + encodeURIComponent(id));
export const placeOrder = data => customerRequest("/api/orders", "POST", data);
