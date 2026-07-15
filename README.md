# 🛒 SofyCart

<div align="center">

### A Modern Full-Stack E-Commerce Platform

Built with **Next.js 16**, **TypeScript**, **Prisma**, **MySQL**, **NextAuth**, **Paystack**, **Cloudinary**, and **Tailwind CSS**

---

### 🌐 Live Demo

## https://sofycart.vercel.app

</div>

---

# 📖 Overview

SofyCart is a modern, production-ready full-stack e-commerce application developed to simulate the functionality of a real online shopping platform.

The project demonstrates professional software engineering practices by integrating secure authentication, role-based authorization, online payment processing, cloud image management, responsive UI design, and an administrator dashboard capable of managing products, orders, and users.

The application was designed and developed as a portfolio-quality project to showcase full-stack development skills using the latest Next.js App Router architecture.

---

# ✨ Key Features

## 👤 Customer Features

- User Registration
- Secure Login
- Product Catalog
- Product Details
- Shopping Cart
- Wishlist
- Secure Checkout
- Paystack Payment
- Download PDF Receipt
- Print Receipt
- Responsive Design
- Order History

---

## 👨‍💼 Administrator Features

- Secure Admin Authentication
- Dashboard Analytics
- Product Management
- Add Products
- Edit Products
- Delete Products
- Cloudinary Image Upload
- Order Management
- User Management
- Promote User to Administrator
- Remove Administrator Privileges
- Protection Against Removing the Last Administrator

---

# 📸 Screenshots

## Customer Experience

- Home Page
- Product Listing
- Product Details
- Shopping Cart
- Wishlist
- Checkout
- Payment Receipt

---

## Administrator Experience

- Dashboard
- Product Management
- Order Management
- User Management

> Screenshots are available inside the **screenshots/** folder.

---

# 🛠 Technology Stack

## Frontend

- Next.js 16
- React
- TypeScript
- Tailwind CSS

---

## Backend

- Next.js Route Handlers
- Prisma ORM
- MySQL

---

## Authentication

- NextAuth.js
- Credentials Provider
- JWT Session Strategy

---

## Payment Gateway

- Paystack

---

## Cloud Storage

- Cloudinary

---

## Deployment

- Vercel
- Railway MySQL

---

# 🏗 System Architecture

```
User
   │
   ▼
Next.js Frontend
   │
   ▼
API Routes
   │
   ▼
Prisma ORM
   │
   ▼
MySQL Database

External Services

• Paystack
• Cloudinary
• Vercel
• Railway
```

---

# 📁 Project Structure

```text
src
│
├── app
├── auth
├── components
├── context
├── data
├── generated
├── lib
├── types
│
prisma
│
public
│
screenshots
```

---

# 🚀 Getting Started

Clone the repository

```bash
git clone https://github.com/adeniyiabolarin/my-store-advance.git
```

Navigate into the project

```bash
cd my-store-advance
```

Install dependencies

```bash
npm install
```

Run the development server

```bash
npm run dev
```

Visit

```
http://localhost:3000
```

---

# ⚙ Environment Variables

Create a `.env.local` file.

```env
DATABASE_URL=

NEXTAUTH_SECRET=

PAYSTACK_PUBLIC_KEY=
PAYSTACK_SECRET_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

# 💳 Payment Flow

The checkout process follows this sequence:

1. Customer fills checkout form
2. Paystack payment initialized
3. Order created
4. Customer redirected to Paystack
5. Payment verified
6. Receipt generated
7. Receipt downloadable as PDF
8. Receipt printable

---

# 🔐 Authentication

Authentication is implemented using **NextAuth.js**.

Features include:

- Credentials Authentication
- JWT Sessions
- Protected Routes
- Role-Based Authorization
- Admin Access Control

---

# 👨‍💻 Engineering Highlights

This project demonstrates practical experience with:

- Full-Stack Development
- REST API Design
- Database Modeling
- Authentication
- Authorization
- Payment Integration
- Cloud Media Storage
- State Management
- Responsive Design
- Production Deployment
- Modern React Patterns
- App Router Architecture

---

# 🚧 Future Improvements

Future versions may include:

- Product Reviews
- Product Ratings
- Coupons & Discounts
- Search Filters
- Order Tracking
- Email Notifications
- Inventory Alerts
- Sales Analytics
- Multiple Payment Providers
- Customer Support Chat

---

# 👨‍💻 Author

## Adeniyi Abolarin

Mechanical Engineer transitioning into Full-Stack Software Engineering.

Passionate about building scalable, maintainable, and production-ready web applications using modern JavaScript technologies.

GitHub:

https://github.com/adeniyiabolarin

---

# 📄 License

This project was developed for educational, portfolio, and demonstration purposes.

---

# 🙏 Acknowledgements

Special thanks to the teams behind:

- Next.js
- React
- Prisma
- NextAuth.js
- Tailwind CSS
- Paystack
- Cloudinary
- Railway
- Vercel

---

<div align="center">

### ⭐ If you found this project interesting, please consider giving it a star.

Thank you for visiting the SofyCart repository.

</div>