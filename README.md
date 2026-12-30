# 🛍️ ShopHub — Tech E-commerce (Next.js + NestJS)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)

🇺🇸 **English:** Full-stack tech e-commerce application built with **Next.js (App Router) + TypeScript + Tailwind CSS** on the frontend and **NestJS + TypeScript** on the backend. Includes product catalog, category & search filters, interactive cart drawer, real-time stock validation, and order creation.

🇪🇸 **Español:** Aplicación e-commerce full-stack construida con **Next.js (App Router) + TypeScript + Tailwind CSS** en el frontend y **NestJS + TypeScript** en el backend. Incluye catálogo de productos, filtros por categoría y búsqueda, carrito lateral interactivo, validación de stock en tiempo real y creación de órdenes.

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/products` | List products (`?category=`, `?search=`) |
| `GET` | `/api/products/:id` | Get product details |
| `GET` | `/api/orders` | List confirmed orders |
| `POST` | `/api/orders` | Create an order and update product stock |

---

## 🚀 Quick Start / Ejecución local

### 1. Backend (NestJS)
```bash
cd backend
npm install
npm run dev
```
API runs at `http://localhost:4001`.

### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:3000`.
