import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
import { useProducts } from '../context/ProductContext';
import '../App.css'; // Ensure we have styles

const BannerSlider = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const offers = [
        {
            id: 1,
            title: "Mega Savings on",
            highlight: "Premium Tech",
            desc: "Up to 60% Off | Limited Time Deal",
            color: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
            btnColor: "#4ade80",
            img: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/b8e07dd39450c999.jpg?q=20"
        },
        {
            id: 2,
            title: "Trending Styles in",
            highlight: "Urban Fashion",
            desc: "Refresh your wardrobe today",
            color: "linear-gradient(135deg, #833ab4 0%, #fd1d1d 50%, #fcb045 100%)",
            btnColor: "#fff",
            img: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/352e6f0f8034fab5.jpg?q=20"
        },
        {
            id: 3,
            title: "Flash Sale on",
            highlight: "Smart Gadgets",
            desc: "Prices drop for 24 hours only",
            color: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
            btnColor: "#212121",
            img: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/aa1b237568f40b88.jpg?q=20"
        }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % offers.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [offers.length]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="banner-slider-container container"
            style={{ overflow: 'hidden', position: 'relative', marginTop: '20px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
        >
            <div
                className="banner-track"
                style={{
                    display: 'flex',
                    transform: `translateX(-${currentIndex * 100}%)`,
                    transition: 'transform 1s cubic-bezier(0.2, 0.8, 0.2, 1)'
                }}
            >
                {offers.map((offer) => (
                    <div
                        key={offer.id}
                        className="banner-slide"
                        style={{
                            minWidth: '100%',
                            background: offer.color,
                            position: 'relative',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            height: '320px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 6%'
                        }}
                    >
                        <div className="banner-content" style={{ zIndex: 2, maxWidth: '60%' }}>
                            <h1 style={{
                                fontSize: '3.5rem',
                                marginBottom: '0.2rem',
                                color: '#fff',
                                textShadow: '0 4px 15px rgba(0,0,0,0.4)',
                                fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
                                fontWeight: '800',
                                letterSpacing: '-1px',
                                lineHeight: '1.1'
                            }}>
                                {offer.title} <br />
                                <span className="highlight" style={{
                                    color: '#fff',
                                    background: 'linear-gradient(120deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.2) 100%)',
                                    padding: '0 10px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    marginTop: '10px',
                                    display: 'inline-block'
                                }}>{offer.highlight}</span>
                            </h1>
                            <p style={{
                                fontSize: '1.4rem',
                                color: '#eee',
                                marginBottom: '2rem',
                                fontWeight: '500',
                                textShadow: '0 2px 5px rgba(0,0,0,0.5)'
                            }}>{offer.desc}</p>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="banner-btn"
                                style={{
                                    background: offer.btnColor,
                                    color: offer.btnColor === '#fff' ? '#000' : '#fff',
                                    border: 'none',
                                    padding: '12px 32px',
                                    fontSize: '1.1rem',
                                    fontWeight: '700',
                                    borderRadius: '50px',
                                    cursor: 'pointer',
                                    boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
                                }}
                                onClick={() => {
                                    const el = document.getElementById('products');
                                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                                }}
                            >
                                Shop Now
                            </motion.button>
                        </div>

                        <div
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                backgroundImage: `url(${offer.img})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                opacity: 0.3,
                                zIndex: 1,
                                mixBlendMode: 'overlay'
                            }}
                        ></div>
                    </div>
                ))}
            </div>
            {/* 
      <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '10px', zIndex: 10 }}>
        {offers.map((_, idx) => (
          <div
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            style={{
              width: idx === currentIndex ? '24px' : '10px',
              height: '10px',
              borderRadius: '50px',
              background: idx === currentIndex ? '#fff' : 'rgba(255,255,255,0.4)',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
              boxShadow: idx === currentIndex ? '0 0 10px rgba(255,255,255,0.5)' : 'none'
            }}
          />
        ))}
      </div> */}
            <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '10px', zIndex: 10 }}>
                {offers.map((_, idx) => (
                    <motion.div
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        animate={{
                            width: idx === currentIndex ? 30 : 10,
                            backgroundColor: idx === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.4)'
                        }}
                        style={{
                            height: '10px',
                            borderRadius: '50px',
                            cursor: 'pointer',
                            boxShadow: idx === currentIndex ? '0 0 10px rgba(255,255,255,0.5)' : 'none'
                        }}
                    />
                ))}
            </div>
        </motion.div>
    );
};

const HomePage = ({ searchTerm, setSearchTerm }) => {
    const { products, loading, fetchProducts, scrollPosition, setScrollPosition } = useProducts();
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = ['All', 'Mobiles', 'Fashion', 'Electronics', 'Home', 'Appliances', 'Beauty', 'Toys', 'Grocery', 'Furniture'];

    const categoryImages = {
        'Mobiles': 'https://rukminim1.flixcart.com/flap/80/80/image/22fddf3c7da4c4f4.png?q=100',
        'Fashion': 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=80&h=80&fit=crop&q=80',
        'Electronics': 'https://rukminim1.flixcart.com/flap/80/80/image/69c6589653afdb9a.png?q=100',
        'Home': 'https://rukminim1.flixcart.com/flap/80/80/image/ab7e2b022a4587dd.jpg?q=100',
        'Appliances': 'https://rukminim1.flixcart.com/flap/80/80/image/0ff199d1bd27eb98.png?q=100',
        'Beauty': 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=80&h=80&fit=crop&q=80',
        'Toys': 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=80&h=80&fit=crop&q=80',
        'Grocery': 'https://rukminim1.flixcart.com/flap/80/80/image/29327f40e9c4d26b.png?q=100',
        'Furniture': 'https://rukminim1.flixcart.com/flap/80/80/image/ab7e2b022a4587dd.jpg?q=100'
    };

    // Save scroll position when unmounting (leaving Home)
    useEffect(() => {
        return () => {
            setScrollPosition(window.scrollY);
        };
    }, [setScrollPosition]);

    // Fetch products and handle scroll restoration
    useEffect(() => {
        // If we are changing category or search, we might want to reset scroll, 
        // BUT fetchProducts is called here.
        fetchProducts(searchTerm, selectedCategory);
    }, [selectedCategory, searchTerm]);

    // Restore scroll when not loading and we have products and a saved position
    useEffect(() => {
        if (!loading && products.length > 0 && scrollPosition > 0) {
            window.scrollTo(0, scrollPosition);
        } else if (!loading && (scrollPosition === 0 || products.length === 0)) {
            // New search or fresh load
            window.scrollTo(0, 0);
        }
    }, [loading, products, scrollPosition]);

    const handleCategoryClick = (cat) => {
        setSearchTerm('');
        setSelectedCategory(cat);
        setScrollPosition(0); // Explicitly reset scroll for new category
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <main>
            <motion.div
                className="category-bar-container"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <div className="category-bar container">
                    {categories.filter(c => c !== 'All').map(cat => (
                        <motion.div
                            key={cat}
                            whileHover={{ scale: 1.1, color: '#8b5cf6' }}
                            whileTap={{ scale: 0.9 }}
                            className={`nav-cat-item ${selectedCategory === cat ? 'active' : ''}`}
                            onClick={() => handleCategoryClick(cat)}
                        >
                            <div className="cat-icon-container">
                                <img src={categoryImages[cat]} alt={cat} referrerPolicy="no-referrer" />
                            </div>
                            <span>{cat}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Only show Banner when on 'All' category and not searching */}
            {selectedCategory === 'All' && !searchTerm && <BannerSlider />}

            <section className="products container" id="products">
                <div className="section-header-row">
                    <h2>{searchTerm ? `Results for "${searchTerm}"` : (selectedCategory === 'All' ? 'Best of Electronics & Fashion' : selectedCategory)}</h2>
                    <button className="view-all-btn" onClick={() => {
                        setSelectedCategory('All');
                        setSearchTerm('');
                        const el = document.getElementById('products');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}>View All</button>
                </div>

                {loading ? (
                    <div className="loading">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTop: '3px solid var(--primary)', borderRadius: '50%' }}
                        />
                        <span style={{ marginLeft: '10px' }}>Loading products...</span>
                    </div>
                ) : (
                    <motion.div
                        className="product-grid"
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                    >
                        {products.length > 0 ? (
                            products.map(product => (
                                <motion.div key={product.id} variants={itemVariants}>
                                    <ProductCard product={product} />
                                </motion.div>
                            ))
                        ) : (
                            <div className="no-products">
                                <h3>No products found.</h3>
                            </div>
                        )}
                    </motion.div>
                )}
            </section>
        </main>
    );
};

export default HomePage;
