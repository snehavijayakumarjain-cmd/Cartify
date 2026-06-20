import React from "react";
import "./assets/Footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        {/* LEFT */}
        <div className="footer-left">
          <h3 className="footer-title">Cartify</h3>
          <p className="footer-tagline">
            A seamless and secure eCommerce cart system for effortless shopping and checkout.
          </p>
        </div>

        {/* RIGHT LINKS */}
        <div className="footer-links">
          <a href="#">About Us</a>
          <a href="#">Contact</a>
          <a href="#">Terms</a>
          <a href="#">Privacy</a>
        </div>

      </div>

      {/* BOTTOM */}
      <div className="footer-bottom">
        <p>© 2026 Cartify. All rights reserved.</p>
      </div>
    </footer>
  );
}