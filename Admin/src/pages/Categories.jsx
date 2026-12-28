import {Link} from "react-router-dom";
import {useData} from "../context/DataContext";
import {Heading,ProductImage} from "../components/Shared";
import {categories,types} from "../api";
export default function Categories(){
 const {products}=useData();
 return <><Heading title="Categories" subtitle="Forever's existing category and product-type structure"/><div className="category-grid">{categories.map(c=>{const rows=products.filter(p=>p.category===c);return <div className="card panel category-card" key={c}><div className="category-preview">{rows.slice(0,3).map(p=><ProductImage key={p.id} image={p.image} name={p.name}/>)}</div><h2>{c}</h2><p>{rows.length} products</p><div>{types.map(t=><div className="category-count" key={t}><span>{t}</span><b>{rows.filter(p=>p.type===t).length}</b></div>)}</div><Link className="btn btn-outline-primary mt-3" to={"/products?category="+c}>View products</Link></div>})}</div><div className="card panel mt-3"><h2>Product types</h2><div className="type-row">{types.map(t=><Link className="type-tile" key={t} to={"/products?type="+t}><strong>{t}</strong><span>{products.filter(p=>p.type===t).length} products</span></Link>)}</div></div></>;
}
