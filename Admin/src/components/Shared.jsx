import {Link} from "react-router-dom";
import {ImageOff} from "lucide-react";
import {imageUrl} from "../api";
import {useState,useEffect} from "react";
export function Heading({title,subtitle,action}){return <div className="page-heading"><div><div className="breadcrumb-small"><Link to="/">Home</Link><span>/</span>{title}</div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}
export function ProductImage({image,name="",className=""}){const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[image]);return <div className={"product-image "+className}>{image&&!failed?<img src={imageUrl(image)} alt={name} onError={()=>setFailed(true)} loading="lazy"/>:<ImageOff size={20} aria-label="Image unavailable"/>}</div>}
export function Badge({status}){return <span className={"status-badge "+String(status).toLowerCase().replaceAll(" ","-")}>{status}</span>}
export function Empty({text="No records yet."}){return <div className="empty-state">{text}</div>}
export function StateNotice({loading,children}){return loading?<div className="empty-state">Loading records...</div>:children}
