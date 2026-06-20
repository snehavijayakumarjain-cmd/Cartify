import React from "react";
import "./assets/styles.css";

export function ProductList({ products, onAddToCart }) {

  if (!Array.isArray(products) || products.length === 0) {
    return <p className="no-products">No products available.</p>;
  }

  return (
    <div className="product-list">

      <div className="product-grid">

        {products.map((product) => {

          // ✅ SAFE IMAGE HANDLING
          const imageUrl =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images[0]
              : "https://via.placeholder.com/150";

          return (
            <div
              key={product.productId}
              className="product-card"
            >

              <img
                src={imageUrl}
                alt={product.name || "Product"}
                className="product-image"
              />

              <div className="product-info">

                <h3>{product.name || "No Name"}</h3>

                <p>{product.description || "No description available"}</p>

                <p>
                  ₹{Number(product.price || 0).toFixed(2)}
                </p>

                <button
                  onClick={() => {
                    if (onAddToCart) {
                      onAddToCart(product.productId);
                    }
                  }}
                >
                  Add to Cart
                </button>

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}