import {useMemo,useState} from "react";
import {useData} from "../context/DataContext";
import {Heading,Empty,StateNotice} from "../components/Shared";
import {money} from "../api";
export default function Customers(){
 const {orders,loading}=useData(),[q,setQ]=useState("");
 const customers=useMemo(()=>{const map=new Map();for(const o of orders){const prev=map.get(o.email)||{email:o.email,name:o.name,orders:0,delivered:0};prev.orders++;if(o.status==="Delivered")prev.delivered+=o.total;map.set(o.email,prev);}return [...map.values()];},[orders]);
 const rows=customers.filter(c=>(c.name+" "+c.email).toLowerCase().includes(q.toLowerCase()));
 return <><Heading title="Customers" subtitle="Unique customers who have placed orders (not registered user accounts)"/><div className="card panel"><div className="table-controls"><input className="form-control" placeholder="Search customers" aria-label="Search customers" value={q} onChange={e=>setQ(e.target.value)}/></div><StateNotice loading={loading}>{rows.length?<div className="table-responsive"><table className="table admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Delivered order value</th></tr></thead><tbody>{rows.map(c=><tr key={c.email}><td><div className="product-cell"><span className="avatar">{c.name[0].toUpperCase()}</span>{c.name}</div></td><td>{c.email}</td><td>{c.orders}</td><td>{money(c.delivered)}</td></tr>)}</tbody></table></div>:<Empty text="No customers found. Customer records appear when orders are placed."/>}</StateNotice></div></>;
}
