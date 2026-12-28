import React from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation } from 'react-router-dom'
import SmartList from './pages/SmartList'
import Home from './pages/Home'
import { Toaster } from "react-hot-toast";
import Footer from './components/Footer';
import { useAppContext } from './context/AppContext';
import Login from './components/Login';
import AllProducts from './pages/AllProducts';
import ProductCategory from './pages/ProductCategory';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import AddAddress from './pages/AddAddress';
import MyOrders from './pages/MyOrders';
import SellerLogin from './components/seller/SellerLogin';
import SellerLayout from './pages/seller/SellerLayout';
import AddProduct from './pages/seller/AddProduct';
import ProductList from './pages/seller/ProductList';
import Orders from './pages/seller/Orders';
import Loading from './components/Loading';
import CartDrawer from './components/CartDrawer';
import CommandSearch from './components/CommandSearch';
import QuickViewModal from './components/QuickViewModal';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Recipes from './pages/Recipes';
import MealPlanner from './pages/MealPlanner';

const App = () => {

  const isSellerPath = useLocation().pathname.includes("seller");
  const {showUserLogin, isSeller} = useAppContext()

  return (
    <div className='text-default min-h-screen flex flex-col text-gray-800 bg-white'>

     {isSellerPath ? null : <Navbar/>} 
     {showUserLogin ? <Login/> : null}
     {!isSellerPath && <CartDrawer/>}
     {!isSellerPath && <CommandSearch/>}
     {!isSellerPath && <QuickViewModal/>}

     <Toaster
       position="top-center"
       toastOptions={{
         duration: 2800,
         style: {
           borderRadius: '12px',
           background: '#111827',
           color: '#fff',
           fontSize: '14px',
           padding: '10px 16px',
         },
         success: {
           iconTheme: { primary: '#10b981', secondary: '#fff' },
         },
       }}
     />

      <div className={`flex-1 ${isSellerPath ? "" : "px-4 sm:px-6 md:px-14 lg:px-20 xl:px-28 max-w-[1440px] w-full mx-auto"}`}>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/products' element={<AllProducts/>} />
          <Route path='/products/:category' element={<ProductCategory/>} />
          <Route path='/products/:category/:id' element={<ProductDetails/>} />
          <Route path='/smart-list' element={<SmartList/>} />
          <Route path='/recipes' element={<Recipes/>} />
          <Route path='/meal-planner' element={<MealPlanner/>} />
          <Route path='/wishlist' element={<Wishlist/>} />
          <Route path='/profile' element={<Profile/>} />
          <Route path='/cart' element={<Cart/>} />
          <Route path='/add-address' element={<AddAddress/>} />
          <Route path='/my-orders' element={<MyOrders/>} />
          <Route path='/loader' element={<Loading/>} />
          <Route path='/seller' element={isSeller ? <SellerLayout/> : <SellerLogin/>}>
            <Route index element={isSeller ? <AddProduct/> : null} />
            <Route path='product-list' element={<ProductList/>} />
            <Route path='orders' element={<Orders/>} />
          </Route>
        </Routes>
      </div>
     {!isSellerPath && <Footer/>}
    </div>
  )
}

export default App
