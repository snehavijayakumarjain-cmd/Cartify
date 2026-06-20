// AppRoutes.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import LoginPage from "./LoginPage";
import RegistrationPage from "./RegistrationPage";
import CustomerHomePage from "./CustomerHomePage";
import CartPage from "./CartPage";
import OrderPage from "./OrderPage";
import AdminLogin from "./AdminLogin"; 
import AdminDashboard from "./AdminDashboard";

export default function AppRoutes() {
  return (
    <Routes>
      {/* login page */}
      <Route path="/login" element={<LoginPage />} />

      {/* register page */}
      <Route path="/register" element={<RegistrationPage />} />

      {/* default route */}
      <Route path="/" element={<LoginPage />} />

      {/* customer home */}
      <Route path="/customerhome" element={<CustomerHomePage />} />

      {/* cart */}
      <Route path="/usercartpage" element={<CartPage />} />

      {/* orders */}
      <Route path="/orders" element={<OrderPage />} />

      {/* admin login */}
      <Route path="/admin" element={<AdminLogin />} />

      {/* admin dashboard */}
      <Route path="/admindashboard" element={<AdminDashboard />} />
    </Routes>
  );
}
