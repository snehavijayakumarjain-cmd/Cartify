
import React, { useEffect, useState } from "react";
import "./CartPage.css";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [username, setUsername] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const shipping = 370;

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });

  const loadCart = async () => {
    try {
      const res = await fetch("http://localhost:9090/api/cart/items", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Cart load failed");
      }

      const data = await res.json();

      const items = data?.cart?.products || [];

      const formatted = items.map((i) => ({
        product_id: i.product_id,
        name: i.name,
        image_url: i.image_url,
        quantity: Number(i.quantity),
        price_per_unit: Number(i.price_per_unit),
        total_price: Number(i.price_per_unit) * Number(i.quantity),
      }));

      setCartItems(formatted);
      setUsername(data?.username || "");
    } catch (err) {
      console.error("CART ERROR:", err);
    }
  };

  useEffect(() => {
    if (token) {
      loadCart();
    }
  }, []);

  useEffect(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + item.total_price,
      0
    );

    setSubtotal(total);
  }, [cartItems]);

  const updateQty = async (productId, qty) => {
    if (qty <= 0) {
      return removeItem(productId);
    }

    try {
      const res = await fetch(
        `http://localhost:9090/api/cart/update?productId=${productId}&quantity=${qty}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        setCartItems((prev) =>
          prev.map((i) =>
            i.product_id === productId
              ? {
                  ...i,
                  quantity: qty,
                  total_price: i.price_per_unit * qty,
                }
              : i
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeItem = async (productId) => {
    try {
      const res = await fetch(
        `http://localhost:9090/api/cart/remove?productId=${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        setCartItems((prev) =>
          prev.filter((i) => i.product_id !== productId)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const checkout = async () => {
    console.log("STEP 1: BUTTON CLICKED");

    try {
      if (!token) {
        alert("Login required");
        navigate("/login");
        return;
      }

      const loaded = await loadRazorpay();

      console.log("STEP 2: Razorpay loaded =", loaded);

      if (!loaded) {
        alert("Failed to load Razorpay");
        return;
      }

      const response = await fetch(
        "http://localhost:9090/api/payment/create",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            totalAmount: subtotal + shipping,
          }),
        }
      );

      console.log("STEP 3: Status =", response.status);

      const text = await response.text();

      console.log("STEP 4: Response =", text);

      if (!response.ok) {
        throw new Error(text);
      }

      const order = JSON.parse(text);

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "Cartify",

        handler: async function (paymentResponse) {
          const verify = await fetch(
            "http://localhost:9090/api/payment/verify",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,
                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,
                razorpay_signature:
                  paymentResponse.razorpay_signature,
              }),
            }
          );

          if (verify.ok) {
            alert("Payment Success");
            navigate("/customerhome");
          } else {
            alert("Payment verification failed");
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error("CHECKOUT ERROR:", err);
      alert(err.message);
    }
  };

  const totalQty = () =>
    cartItems.reduce((sum, i) => sum + i.quantity, 0);

  if (!cartItems.length) {
    return (
      <div className="cart-page empty">
        <h2>Your Cart is Empty</h2>
      </div>
    );
  }

  return (
    <div style={{ width: "100vw" }}>
      <Header
        cartCount={totalQty()}
        username={username}
      />

      <div className="cart-container">
        <div className="cart-page">
          <h2>Shopping Cart</h2>

          {cartItems.map((item) => (
            <div
              key={item.product_id}
              className="cart-item"
            >
              <img
                src={item.image_url}
                alt={item.name}
                width={90}
                height={90}
              />

              <div>
                <h3>{item.name}</h3>

                <button
                  onClick={() =>
                    updateQty(
                      item.product_id,
                      item.quantity - 1
                    )
                  }
                >
                  -
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() =>
                    updateQty(
                      item.product_id,
                      item.quantity + 1
                    )
                  }
                >
                  +
                </button>

                <p>₹{item.total_price}</p>

                <button
                  onClick={() =>
                    removeItem(item.product_id)
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="checkout-section">
          <h2>Order Summary</h2>

          <p>Subtotal: ₹{subtotal}</p>
          <p>Shipping: ₹{shipping}</p>

          <h3>Total: ₹{subtotal + shipping}</h3>

          <button
            onClick={() =>
              alert("TEST BUTTON WORKING")
            }
          >
            Test Button
          </button>

          <br />
          <br />

          <button onClick={checkout}>
            Pay with Razorpay
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CartPage;