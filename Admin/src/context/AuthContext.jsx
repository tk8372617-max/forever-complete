import {createContext,useContext,useEffect,useState} from "react";
import {request} from "../api";
const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const expired=()=>setUser(null);
    window.addEventListener("admin-expired",expired);
    if(sessionStorage.getItem("forever-admin-token"))request("/api/admin/me").then(setUser).catch(()=>setUser(null)).finally(()=>setLoading(false));
    else setLoading(false);
    return()=>window.removeEventListener("admin-expired",expired);
  },[]);
  async function login(email,password){
    const data=await request("/api/admin/login",{method:"POST",body:{email,password}});
    sessionStorage.setItem("forever-admin-token",data.token);
    setUser(await request("/api/admin/me"));
  }
  async function logout(){try{await request("/api/admin/logout",{method:"POST"});}finally{sessionStorage.removeItem("forever-admin-token");setUser(null);}}
  return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
