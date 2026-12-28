import {Link} from "react-router-dom";
import {Package,ShoppingBag,Users,Wallet,Plus,ArrowUpRight,Layers} from "lucide-react";
import {useData} from "../context/DataContext";
import {Heading,ProductImage,Badge,Empty,StateNotice} from "../components/Shared";
import {money,categories} from "../api";
export default function Dashboard(){
 const {products,orders,loading}=useData();
 const customers=new Set(orders.map(o=>o.email)).size;
 const revenue=orders.filter(o=>o.status==="Delivered").reduce((sum,o)=>sum+o.total,0);
 const stats=[["Total products",products.length,Package,"teal"],["Total orders",orders.length,ShoppingBag,"amber"],["Customers",customers,Users,"blue"],["Delivered order value",money(revenue),Wallet,"purple"]];
 return <><Heading title="Dashboard" subtitle="Overview of your Forever store" action={<Link className="btn btn-primary" to="/products/new"><Plus size={18}/> Add product</Link>}/>
 <div className="dashboard-grid">{stats.map(([label,value,Icon,color])=><div className="card stat-card" key={label}><div className={"stat-icon "+color}><Icon size={24}/></div><div><p>{label}</p><h2>{loading?"—":value}</h2></div></div>)}</div>
 <div className="dashboard-row"><div className="card panel"><div className="panel-header"><div><h2>Products by category</h2><p>Current product catalog</p></div><Layers size={22}/></div><StateNotice loading={loading}>{categories.map((c,i)=>{const total=products.filter(p=>p.category===c).length;return <div className="bar-row" key={c}><div><strong>{c}</strong><span>{total} products</span></div><div className="bar-track"><div className={"category-bar bar-"+i} style={{width:(products.length?total/products.length*100:0)+"%"}}/></div></div>})}</StateNotice><Link className="text-link" to="/categories">View categories <ArrowUpRight size={16}/></Link></div>
 <div className="card panel"><div className="panel-header"><div><h2>Order status</h2><p>Live from your orders</p></div><ShoppingBag size={22}/></div>{["Pending","Confirmed","Shipped","Delivered","Cancelled"].map(s=><div className="order-summary" key={s}><Badge status={s}/><b>{orders.filter(o=>o.status===s).length}</b></div>)}<Link to="/orders" className="text-link">View all orders <ArrowUpRight size={16}/></Link></div></div>
 <div className="card panel"><div className="panel-header"><div><h2>Catalog preview</h2><p>Products from your Forever collection</p></div><Link to="/products" className="btn btn-outline-primary btn-sm">View all products</Link></div><StateNotice loading={loading}>{products.length?<div className="table-responsive"><table className="table admin-table"><thead><tr><th>Product</th><th>Category</th><th>Type</th><th>Price</th><th>Stock</th></tr></thead><tbody>{products.slice(0,5).map(p=><tr key={p.id}><td><Link to={"/products/"+p.id+"/edit"} className="product-cell"><ProductImage image={p.image} name={p.name}/><strong>{p.name}</strong></Link></td><td>{p.category}</td><td>{p.type}</td><td>{money(p.price)}</td><td>{p.stock===null?"Untracked":p.stock}</td></tr>)}</tbody></table></div>:<Empty text="Add your first product to get started."/>}</StateNotice></div></>;
}
