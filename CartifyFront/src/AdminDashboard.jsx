// AdminDashboard.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Footer } from "./Footer";
import Logo from "./Logo";
import "./assets/admin.css";
import CustomModal from "./CustomModal";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [modalType, setModalType] = useState(null);
  const [response, setResponse] = useState(null);

  // ✅ JWT helper
  const getToken = () => localStorage.getItem("token");

  const safeParse = async (response) => {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      return text;
    }
  };

  const cardData = [
    { title: "Add Product", modalType: "addProduct", team: "Product Management" },
    { title: "Delete Product", modalType: "deleteProduct", team: "Product Management" },
    { title: "Modify User", modalType: "modifyUser", team: "User Management" },
    { title: "View User Details", modalType: "viewUser", team: "User Management" },
    { title: "Monthly Business", modalType: "monthlyBusiness", team: "Analytics" },
    { title: "Day Business", modalType: "dailyBusiness", team: "Analytics" },
    { title: "Yearly Business", modalType: "yearlyBusiness", team: "Analytics" },
    { title: "Overall Business", modalType: "overallBusiness", team: "Analytics" },
  ];

  const handleLogout = async () => {
    try {
      const res = await fetch("http://localhost:9090/api/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (res.ok) {
        localStorage.removeItem("token");
        navigate("/admin");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // ================= ADD PRODUCT =================
  const handleAddProductSubmit = async (productData) => {
    try {
      const res = await fetch("http://localhost:9090/admin/products/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await safeParse(res);

      setResponse(
        res.ok
          ? { message: "Product added successfully", product: data }
          : { message: data || "Error adding product" }
      );

      setModalType("addProduct");
    } catch (error) {
      console.error(error);
      setResponse({ message: "Network error while adding product" });
    }
  };

  // ================= DELETE PRODUCT =================
  const handleDeleteProductSubmit = async ({ productId }) => {
    try {
      const res = await fetch("http://localhost:9090/admin/products/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ productId }),
      });

      const data = await safeParse(res);

      setResponse(
        res.ok
          ? { message: "Delete Success" }
          : { message: data || "Delete failed" }
      );

      setModalType("deleteProduct");
    } catch (error) {
      console.error(error);
      setResponse({ message: "Network error" });
    }
  };

  // ================= VIEW USER =================
  const handleViewUserSubmit = async ({ userId }) => {
    try {
      const res = await fetch("http://localhost:9090/admin/user/getbyid", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ userId }),
      });

      const data = await safeParse(res);

      setResponse(res.ok ? { user: data } : { message: data || "User not found" });

      setModalType("viewUser");
    } catch (error) {
      console.error(error);
      setResponse({ message: "Network error" });
    }
  };

  // ================= MODIFY USER =================
  const handleModifyUserSubmit = async (data) => {
    try {
      const url = data.username
        ? "http://localhost:9090/admin/user/modify"
        : "http://localhost:9090/admin/user/getbyid";

      const method = data.username ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(data.username ? data : { userId: data.userId }),
      });

      const result = await safeParse(res);

      setResponse(
        res.ok ? { user: result } : { message: result || "Operation failed" }
      );

      setModalType("modifyUser");
    } catch (error) {
      console.error(error);
      setResponse({ message: "Network error" });
    }
  };

  // ================= BUSINESS =================
  const fetchBusiness = async (url, key, modal) => {
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await safeParse(res);

      setResponse(
        res.ok ? { [key]: data } : { message: data || "Error fetching data" }
      );

      setModalType(modal);
    } catch (error) {
      console.error(error);
      setResponse({ message: "Network error" });
    }
  };

  const handleMonthlyBusiness = (d) =>
    fetchBusiness(
      `http://localhost:9090/admin/business/monthly?month=${d.month}&year=${d.year}`,
      "monthlyBusiness",
      "monthlyBusiness"
    );

  const handleDailyBusiness = (d) =>
    fetchBusiness(
      `http://localhost:9090/admin/business/daily?date=${d.date}`,
      "dailyBusiness",
      "dailyBusiness"
    );

  const handleYearlyBusiness = (d) =>
    fetchBusiness(
      `http://localhost:9090/admin/business/yearly?year=${d.year}`,
      "yearlyBusiness",
      "yearlyBusiness"
    );

  const handleOverallBusiness = () =>
    fetchBusiness(
      "http://localhost:9090/admin/business/overall",
      "overallBusiness",
      "overallBusiness"
    );

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <Logo />
        <div className="user-info">
          <span>Admin</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="cards-grid">
          {cardData.map((card, i) => (
            <div
              key={i}
              className="card"
              onClick={() => {
                setModalType(card.modalType);
                setResponse(null);
              }}
            >
              <h3>{card.title}</h3>
              <p>{card.team}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />

      {modalType && (
        <CustomModal
          modalType={modalType}
          onClose={() => {
            setModalType(null);
            setResponse(null);
          }}
          onSubmit={(data) => {
            switch (modalType) {
              case "addProduct":
                return handleAddProductSubmit(data);
              case "deleteProduct":
                return handleDeleteProductSubmit(data);
              case "viewUser":
                return handleViewUserSubmit(data);
              case "modifyUser":
                return handleModifyUserSubmit(data);
              case "monthlyBusiness":
                return handleMonthlyBusiness(data);
              case "dailyBusiness":
                return handleDailyBusiness(data);
              case "yearlyBusiness":
                return handleYearlyBusiness(data);
              case "overallBusiness":
                return handleOverallBusiness();
              default:
                return null;
            }
          }}
          response={response}
        />
      )}
    </div>
  );
};

export default AdminDashboard;