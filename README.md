# 🚀 Cartifyy – Full Stack E-Commerce Platform

Cartifyy is a full-stack e-commerce web application built using **Spring Boot, React (Vite), MySQL, and Docker**, featuring secure authentication and Razorpay payment integration.

---

## 🧩 Features

* 🛒 Product listing & shopping cart system
* 🔐 User authentication (JWT-based security)
* 💳 Razorpay payment gateway integration
* 🗄️ MySQL database for persistent storage
* 🐳 Fully containerized using Docker & Docker Compose
* ⚡ RESTful APIs with Spring Boot
* 🎨 Responsive frontend built with React + Vite

---

## 🏗️ Tech Stack

### Frontend

* React (Vite)
* HTML
* CSS
* JavaScript
* Axios

### Backend

* Java 17
* Spring Boot 3
* Spring Data JPA
* Spring Security
* JWT Authentication

### Database

* MySQL 8

### DevOps

* Docker
* Docker Compose

### Payment Gateway

* Razorpay API

---

## 📁 Project Structure

```text
Cartifyy/
│
├── backend/            # Spring Boot backend
├── frontend/           # React frontend (Vite)
├── docker-compose.yml  # Multi-container setup
├── variable.env.example
└── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/cartifyy.git
cd cartifyy
```

### 2️⃣ Configure Environment Variables

Create a `variable.env` file:

```env
MYSQL_ROOT_PASSWORD=root123
MYSQL_DATABASE=salessavvy

SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=root123

JWT_SECRET=your_jwt_secret_key

RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### 3️⃣ Run with Docker

```bash
docker compose --env-file variable.env up --build
```

---

## 🌐 Access Application

| Service  | URL                   |
| -------- | --------------------- |
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:9090 |
| MySQL    | localhost:3307        |

---

## 💳 Payment Flow (Razorpay)

1. User adds products to cart
2. Backend creates Razorpay order
3. Frontend opens Razorpay Checkout
4. Payment verified via backend API

---

## 🐳 Docker Architecture

```text
React Frontend
      │
      ▼
Spring Boot Backend
      │
      ▼
 MySQL Database

      │
      ▼
 Razorpay API
```

---

## 📌 Key Learnings

* Dockerized full-stack application deployment
* REST API development using Spring Boot
* Secure authentication using JWT
* Razorpay payment integration
* Environment-based configuration management
* Container orchestration with Docker Compose

---

## 🚀 Future Improvements

* Admin Dashboard
* Order Tracking System
* Email Notifications
* Deployment on AWS / Render
* CI/CD Pipeline using GitHub Actions

---

## 👨‍💻 Author

**Sneha Jain**

Full Stack Developer

GitHub: https://github.com/your-username

---

## ⭐ Show Your Support

If you like this project:

* ⭐ Star this repository
* 🍴 Fork this repository
* 📢 Share it with others


   
