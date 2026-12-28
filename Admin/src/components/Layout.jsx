import {useState,useEffect} from "react";
import {NavLink,Outlet,useLocation,useNavigate,Link} from "react-router-dom";
import {LayoutDashboard,Package,PlusCircle,Layers,ShoppingBag,Users,Boxes,Menu,X,Search,LogOut,ExternalLink,ChevronDown,RefreshCw} from "lucide-react";
import {useAuth} from "../context/AuthContext";
import {useData} from "../context/DataContext";
import {STOREFRONT} from "../api";
const groups=[
 {label:"GENERAL",items:[["/","Dashboard",LayoutDashboard]]},
 {label:"CATALOG",items:[["/products","Product list",Package],["/products/new","Add product",PlusCircle],["/categories","Categories",Layers],["/inventory","Inventory",Boxes]]},
 {label:"MANAGEMENT",items:[["/orders","Orders",ShoppingBag],["/customers","Customers",Users]]}
];
export default function Layout(){
 const {user,logout}=useAuth(),{refresh,loading,error}=useData(),location=useLocation(),navigate=useNavigate();
 const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[profile,setProfile]=useState(false);
 useEffect(()=>setOpen(false),[location.pathname]);
 function search(e){e.preventDefault();navigate("/products?q="+encodeURIComponent(query));}
 return <div className="forever-admin">
  {open&&<button className="mobile-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
  <aside className={"admin-sidebar "+(open?"is-open":"")}>
   <Link to="/" className="brand"><img src="/forever-logo.png" alt="Forever"/><span>ADMIN PANEL</span></Link>
   <nav>{groups.map(group=><section key={group.label}><h6>{group.label}</h6>{group.items.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==="/"||to==="/products"}><Icon size={19}/><span>{label}</span></NavLink>)}</section>)}</nav>
   <div className="sidebar-bottom"><a href={STOREFRONT} target="_blank" rel="noreferrer"><ExternalLink size={17}/> View storefront</a><span className="storage"><span className="connection-dot"/>{user.storage==="mongodb"?"MongoDB connected":"Local development"}</span></div>
  </aside>
  <div className="admin-main">
   <header className="admin-header"><button className="icon-btn mobile-menu" onClick={()=>setOpen(v=>!v)} aria-label="Open navigation">{open?<X/>:<Menu/>}</button>
    <form className="header-search" onSubmit={search}><Search size={19}/><input aria-label="Search products" placeholder="Search products..." value={query} onChange={e=>setQuery(e.target.value)}/></form>
    <div className="header-actions"><button className="icon-btn" onClick={refresh} disabled={loading} title="Refresh data"><RefreshCw size={19} className={loading?"spin":""}/></button>
    <a className="icon-btn external" href={STOREFRONT} target="_blank" rel="noreferrer" title="View store"><ExternalLink size={19}/></a>
    <div className="profile-wrap"><button className="profile-button" onClick={()=>setProfile(v=>!v)} aria-expanded={profile}><span className="avatar">A</span><span className="profile-text"><b>Forever Admin</b><small>Administrator</small></span><ChevronDown size={15}/></button>
    {profile&&<div className="profile-menu"><div className="small text-muted px-3 py-2">{user.email}</div><button onClick={logout}><LogOut size={16}/> Sign out</button></div>}</div></div>
   </header>
   <main className="admin-content">{error&&<div className="alert alert-danger d-flex align-items-center justify-content-between">{error}<button className="btn btn-outline-danger btn-sm" onClick={refresh}>Retry</button></div>}<Outlet/></main>
   <footer className="admin-footer">© {new Date().getFullYear()} Forever <span>Store management</span></footer>
  </div>
 </div>;
}
