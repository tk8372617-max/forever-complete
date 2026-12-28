import {useState,useEffect} from "react";
import {Link,useNavigate,useParams} from "react-router-dom";
import {UploadCloud,Save,ArrowLeft} from "lucide-react";
import {useData} from "../context/DataContext";
import {Heading,ProductImage} from "../components/Shared";
import {categories,types,request} from "../api";
const blank={name:"",price:"",category:"Men",type:"Topwear",image:"",description:"",stock:"",sizes:[]};
export default function ProductForm(){
 const {id}=useParams(),navigate=useNavigate(),{products,loading,saveProduct}=useData();
 const [form,setForm]=useState(blank),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[error,setError]=useState("");
 const existing=products.find(p=>String(p.id)===id);
 useEffect(()=>{setError("");setForm(id&&existing?{...existing,price:String(existing.price),stock:existing.stock===null?"":String(existing.stock),sizes:existing.sizes||[]}:blank);},[id,existing]);
 const change=e=>{const {name,value}=e.target;setForm(old=>({...old,[name]:value}));};
 async function upload(e){
  const file=e.target.files?.[0];if(!file)return;
  setUploading(true);setError("");
  try{if(file.size>5*1024*1024)throw new Error("Image must be 5 MB or smaller.");const data=await request("/api/uploads",{method:"POST",headers:{"Content-Type":file.type},body:file});setForm(old=>({...old,image:data.image}));}
  catch(err){setError(err.message);}finally{setUploading(false);e.target.value="";}
 }
 async function submit(e){
  e.preventDefault();setBusy(true);setError("");
  try{await saveProduct(id?Number(id):null,{...form,price:Number(form.price),stock:form.stock===""?null:Number(form.stock)});navigate("/products");}
  catch(err){setError(err.message);}finally{setBusy(false);}
 }
 if(id&&loading)return <div className="empty-state">Loading product...</div>;
 if(id&&!existing)return <div className="card panel"><h2>Product not found</h2><Link to="/products">Back to products</Link></div>;
 return <><Heading title={id?"Edit product":"Add product"} subtitle={id?"Update the product shown on your storefront":"Create a product for the Forever collection"} action={<Link to="/products" className="btn btn-outline-primary"><ArrowLeft size={17}/> Product list</Link>}/>
 <form onSubmit={submit}>{error&&<div className="alert alert-danger">{error}</div>}<div className="form-grid">
 <div className="card panel"><h2>Product information</h2><div className="field"><label htmlFor="name">Product name</label><input className="form-control" id="name" name="name" value={form.name} onChange={change} required maxLength={160} placeholder="e.g. Women Cotton Top"/></div><div className="form-row"><div className="field"><label htmlFor="category">Category</label><select className="form-select" id="category" name="category" value={form.category} onChange={change}>{categories.map(c=><option key={c}>{c}</option>)}</select></div><div className="field"><label htmlFor="type">Product type</label><select className="form-select" id="type" name="type" value={form.type} onChange={change}>{types.map(c=><option key={c}>{c}</option>)}</select></div></div><div className="field"><label htmlFor="description">Description</label><textarea className="form-control" id="description" name="description" rows="5" maxLength={2000} value={form.description} onChange={change} placeholder="Describe the fabric, fit and care..."/></div><div className="field"><label>Available sizes</label><div className="size-picker">{["S","M","L","XL","XXL"].map(s=><button type="button" key={s} aria-pressed={form.sizes.includes(s)} className={form.sizes.includes(s)?"selected":""} onClick={()=>setForm(old=>({...old,sizes:old.sizes.includes(s)?old.sizes.filter(x=>x!==s):[...old.sizes,s]}))}>{s}</button>)}</div></div></div>
 <div><div className="card panel"><h2>Product image</h2><ProductImage image={form.image} name={form.name} className="large-preview"/><label className="upload-control"><UploadCloud size={20}/>{uploading?"Uploading...":"Choose product image"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading||busy} onChange={upload}/></label><small className="text-muted">PNG, JPEG or WebP · Up to 5 MB</small><div className="field"><label htmlFor="image">Image URL or path</label><input id="image" className="form-control" name="image" value={form.image} onChange={change} required placeholder="https://..."/></div></div><div className="card panel"><h2>Price & inventory</h2><div className="field"><label htmlFor="price">Price (USD)</label><input id="price" type="number" className="form-control" name="price" value={form.price} onChange={change} min="0.01" step="0.01" required/></div><div className="field"><label htmlFor="stock">Stock quantity</label><input id="stock" type="number" min="0" step="1" className="form-control" name="stock" value={form.stock} onChange={change} placeholder="Leave empty if untracked"/></div></div></div>
 </div><div className="form-submit"><Link to="/products" className="btn btn-light">Cancel</Link><button className="btn btn-primary" disabled={busy||uploading}><Save size={18}/>{busy?"Saving...":id?"Save changes":"Publish product"}</button></div></form></>;
}
