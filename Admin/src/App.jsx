import {Routes,Route,Navigate} from "react-router-dom";
import {useAuth} from "./context/AuthContext";
import {DataProvider} from "./context/DataContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";
import Categories from "./pages/Categories";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
function Protected(){const {user,loading}=useAuth();if(loading)return <div className="empty-state">Loading Forever Admin...</div>;return user?<DataProvider><Layout/></DataProvider>:<Navigate to="/login" replace/>;}
export default function App(){return <Routes><Route path="/login" element={<Login/>}/><Route element={<Protected/>}><Route index element={<Dashboard/>}/><Route path="products" element={<Products/>}/><Route path="products/new" element={<ProductForm/>}/><Route path="products/:id/edit" element={<ProductForm/>}/><Route path="categories" element={<Categories/>}/><Route path="inventory" element={<Products inventory/>}/><Route path="orders" element={<Orders/>}/><Route path="customers" element={<Customers/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
