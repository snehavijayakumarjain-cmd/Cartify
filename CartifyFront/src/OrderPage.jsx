import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

export default function OrdersPage() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cartCount, setCartCount] = useState(0);
  const [username, setUsername] = useState('');

  const [cartError, setCartError] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchCartCount();
  }, []);

  // ================= FETCH ORDERS =================
  const fetchOrders = async () => {
    try {
      const response = await fetch('http://localhost:9090/api/orders', {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch orders');

      const data = await response.json();

      // ✅ SAFE: handle different backend formats
      setOrders(data?.products || data?.orderItems || []);

      setUsername(data?.username || 'Guest');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ================= FETCH CART COUNT =================
  const fetchCartCount = async () => {
    setIsCartLoading(true);

    try {
      const response = await fetch(
        `http://localhost:9090/api/cart/items/count`,
        { credentials: 'include' }
      );

      const data = await response.json();

      // ✅ FIX: ensure number not object
      setCartCount(data?.count ?? data ?? 0);
      setCartError(false);

    } catch (error) {
      console.error('Cart count error:', error);
      setCartError(true);

    } finally {
      setIsCartLoading(false);
    }
  };

  return (
    <div className="maindiv">
      <div className="customer-homepage">

        <Header
          cartCount={
            isCartLoading ? '...' : cartError ? 'Error' : cartCount
          }
          username={username}
        />

        <main className="main-content">
          <h1 className="form-title">Your Orders</h1>

          {loading && <p>Loading orders...</p>}
          {error && <p className="error-message">{error}</p>}

          {!loading && !error && orders.length === 0 && (
            <p>No orders found. Start shopping now!</p>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="orders-list">

              {orders.map((order, index) => (
                <div key={index} className="order-card">

                  <div className="order-card-header">
                    <h3>
                      Order ID: {order.order_id || order.orderId || 'N/A'}
                    </h3>
                  </div>

                  <div className="order-card-body">

                    <img
                      src={order.image_url || order.imageUrl || ''}
                      alt={order.name || 'product'}
                      className="order-product-image"
                    />

                    <div className="order-details">

                      <h3>Product Name: {order.name || 'N/A'}</h3>

                      <h3>Description: {order.description || 'N/A'}</h3>

                      <h3>Quantity: {order.quantity || 0}</h3>

                      <h3>
                        Price per Unit: ₹
                        {Number(order.price_per_unit ?? order.pricePerUnit ?? 0).toFixed(2)}
                      </h3>

                      <h3>
                        Total Price: ₹
                        {Number(order.total_price ?? order.totalPrice ?? 0).toFixed(2)}
                      </h3>

                    </div>
                  </div>

                </div>
              ))}

            </div>
          )}

        </main>

        <Footer />
      </div>
    </div>
  );
}