import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const [wishlist, setWishlist] = useState([]);
    const { addToast } = useToast();

    // Load from LocalStorage on mount
    useEffect(() => {
        const savedWishlist = localStorage.getItem('nexus_wishlist');
        if (savedWishlist) {
            try {
                const parsed = JSON.parse(savedWishlist);
                // Filter out invalid items (e.g. from before we had IDs)
                const validItems = Array.isArray(parsed) ? parsed.filter(item => item && item.id != null) : [];
                setWishlist(validItems);
            } catch (e) {
                console.error("Failed to parse wishlist", e);
            }
        }
    }, []);

    // Save to LocalStorage whenever wishlist changes
    useEffect(() => {
        localStorage.setItem('nexus_wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

    const addToWishlist = (product) => {
        if (isInWishlist(product.id)) {
            addToast("Item already in Wishlist", "info");
            return;
        }
        setWishlist([...wishlist, product]);
        addToast("Added to your Favourites", "success");
    };

    const removeFromWishlist = (productId) => {
        setWishlist(wishlist.filter(item => item.id !== productId));
        addToast("Removed from Favourites", "info");
    };

    const isInWishlist = (productId) => {
        return wishlist.some(item => item.id === productId);
    };

    const toggleWishlist = (product) => {
        if (isInWishlist(product.id)) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    return (
        <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
};
