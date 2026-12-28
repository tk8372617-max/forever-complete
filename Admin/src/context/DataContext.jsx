import {createContext,useContext,useCallback,useEffect,useState} from "react";
import {request} from "../api";
const DataContext=createContext(null);
export function DataProvider({children}){
  const [products,setProducts]=useState([]),[orders,setOrders]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const refresh=useCallback(async()=>{
    setLoading(true);setError("");
    try{const [p,o]=await Promise.all([request("/api/products"),request("/api/orders")]);setProducts(p);setOrders(o);}
    catch(e){setError(e.message);}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{refresh();},[refresh]);
  async function saveProduct(id,data){
    const p=await request(id?"/api/products/"+id:"/api/products",{method:id?"PUT":"POST",body:data});
    setProducts(old=>id?old.map(x=>x.id===p.id?p:x):[p,...old]);return p;
  }
  async function deleteProduct(id){await request("/api/products/"+id,{method:"DELETE"});setProducts(old=>old.filter(p=>p.id!==id));}
  async function updateOrder(id,status){const o=await request("/api/orders/"+id,{method:"PATCH",body:{status}});setOrders(old=>old.map(x=>x.id===o.id?o:x));await refresh();}
  return <DataContext.Provider value={{products,orders,loading,error,refresh,saveProduct,deleteProduct,updateOrder}}>{children}</DataContext.Provider>;
}
export const useData=()=>useContext(DataContext);
