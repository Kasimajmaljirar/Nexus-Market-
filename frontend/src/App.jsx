import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import AccountPage from './components/AccountPage';
import AdminPage from './components/AdminPage';
import TrackingPage from './components/TrackingPage';
import WishlistPage from './components/WishlistPage';
import AuthPage from './components/AuthPage';
import HomePage from './components/HomePage';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { ProductProvider } from './context/ProductContext';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import './App.css';

// BannerSlider and Home components have been moved to HomePage.jsx

function App() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <ProductProvider>
                <Router>
                  <div className="app">
                    <Navbar onSearch={setSearchTerm} />
                    <Routes>
                      <Route path="/" element={<HomePage searchTerm={searchTerm} setSearchTerm={setSearchTerm} />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/orders" element={<OrdersPage />} />
                      <Route path="/account" element={<AccountPage />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/admin" element={<AdminPage />} />
                      <Route path="/login" element={<AuthPage />} />
                      <Route path="/signup" element={<AuthPage />} />
                      <Route path="/track/:id" element={<TrackingPage />} />
                    </Routes>
                    <Footer />
                    <ChatBot />
                  </div>
                </Router>
              </ProductProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
