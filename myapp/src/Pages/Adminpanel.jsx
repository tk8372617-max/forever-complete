import { ADMIN_URL } from "../api";
import { useEffect } from "react";
export default function Adminpanel(){
  useEffect(()=>{window.location.replace(ADMIN_URL);},[]);
  return <div className="container py-5 text-center">Opening Forever Admin... <a href={ADMIN_URL}>Continue to admin panel</a></div>;
}
