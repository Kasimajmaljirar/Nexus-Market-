import React, { createContext, useContext, useState, useEffect } from 'react';

const ProductContext = createContext();

export const useProducts = () => useContext(ProductContext);

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cachedProducts, setCachedProducts] = useState({}); // Cache by query

    // We can expose a fetch function or just manage state here.
    // For this use case, we want to avoid re-fetching if we already have data for the "default" view.

    const [scrollPosition, setScrollPosition] = useState(0);

    const fetchProducts = async (searchTerm = '', category = 'All') => {
        setLoading(true);
        try {
            let url = 'http://localhost:5000/api/products?';
            if (searchTerm) {
                url += `search=${searchTerm}`;
            } else if (category !== 'All') {
                url += `category=${category}`;
            }

            const res = await fetch(url);
            const data = await res.json();

            setProducts(data);
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch products", error);
            setLoading(false);
        }
    };

    return (
        <ProductContext.Provider value={{ products, loading, fetchProducts, scrollPosition, setScrollPosition }}>
            {children}
        </ProductContext.Provider>
    );
};
