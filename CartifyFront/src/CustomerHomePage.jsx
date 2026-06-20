import React, { useState, useEffect, useCallback } from "react";
import { CategoryNavigation } from "./CategoryNavigation";
import { ProductList } from "./ProductList";
import { Footer } from "./Footer";
import { Header } from "./Header";
import "./assets/customerHome.css";

export default function CustomerHomePage() {
  const [products, setProducts] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [username, setUsername] = useState("");
  const [cartError, setCartError] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);

  // ================= TOKEN =================
  const getToken = () => localStorage.getItem("token");

  // ================= LOAD USER =================
  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) setUsername(storedUsername);
  }, []);

  // ================= SAFE FETCH PRODUCTS =================
  const fetchProducts = async (category = "") => {
    try {
      const token = getToken();

      const url = category
        ? `http://localhost:9090/api/products?category=${encodeURIComponent(category)}`
        : `http://localhost:9090/api/products`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();

      setProducts(Array.isArray(data) ? data : data?.products || []);
    } catch (err) {
      console.error("Product fetch error:", err);
      setProducts([]);
    }
  };

  // ================= CART COUNT =================
  const fetchCartCount = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setIsCartLoading(true);
    setCartError(false);

    try {
      const response = await fetch(
        "http://localhost:9090/api/cart/items/count",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        setCartCount(0);
        return;
      }

      const data = await response.json();
      setCartCount(Number(data?.count) || 0);
    } catch (error) {
      console.error("Cart count error:", error);
      setCartError(true);
    } finally {
      setIsCartLoading(false);
    }
  }, []);

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (username) {
      fetchCartCount();
    }
  }, [username, fetchCartCount]);

  // ================= CATEGORY =================
  const handleCategoryClick = (category) => {
    fetchProducts(category);
  };

  // ================= ADD TO CART =================
  const handleAddToCart = async (productId) => {
    const token = getToken();

    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch("http://localhost:9090/api/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Add to cart failed:", errorText);
        alert("Failed to add product");
        return;
      }

      fetchCartCount();
      alert("Added to cart");
    } catch (error) {
      console.error("Cart error:", error);
      alert("Something went wrong");
    }
  };

  // ================= UI =================
  return (
    <div className="customer-homepage">
      <Header
        cartCount={
          isCartLoading ? "..." : cartError ? "!" : cartCount
        }
        username={username}
      />

      <nav className="navigation">
        <CategoryNavigation onCategoryClick={handleCategoryClick} />
      </nav>

      <main className="main-content">
        <ProductList
          products={products}
          onAddToCart={handleAddToCart}
        />
      </main>

      <Footer />
    </div>
  );
}