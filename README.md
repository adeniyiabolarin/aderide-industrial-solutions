# 🛒 SofyCart

### A Modern Full-Stack E-Commerce Platform

**SofyCart** is a full-stack e-commerce platform built with **Next.js, React, TypeScript, Prisma, MySQL, NextAuth, Paystack, Cloudinary, and Tailwind CSS**.

It provides a complete shopping experience for customers while also providing a protected administration system for managing products, orders, users, inventory, and product images.

> 🌐 **Live Demo:** `https://sofycart.vercel.app`

---

## 🚀 Explore SofyCart

SofyCart is more than a static e-commerce interface.

It is a working full-stack application with:

* 🔐 User authentication
* 👤 Customer accounts
* 🛍️ Product browsing
* 🛒 Shopping cart
* ❤️ Wishlist
* 💳 Paystack payment processing
* 📦 Order creation and management
* 🧾 Digital order receipts
* 🖨️ Receipt printing
* 📄 PDF receipt generation
* 👨‍💼 Protected administrator dashboard
* 📊 Dashboard statistics
* 📦 Product and inventory management
* 👥 User role management
* ☁️ Cloudinary image storage
* 🗄️ MySQL database
* 🔌 REST-style API route handlers
* 🚀 Production deployment on Vercel

**The application is currently deployed and operational.**

---

# ✨ What Can You Do With SofyCart?

## 🛍️ Customer Experience

### Browse Products

Customers can browse products by category and view product information including:

* Product name
* Price
* Description
* Category
* Product image
* Available stock

Products can be sorted by price and filtered by category.

### Product Details

Each product has its own dedicated page where customers can inspect the product before adding it to their shopping cart.

### Shopping Cart

The cart allows customers to:

* Add products
* Remove products
* Increase quantities
* Decrease quantities
* Update quantities
* Clear the cart
* Review order totals before checkout

### Wishlist

Customers can maintain a personal wishlist and add or remove products without immediately purchasing them.

### Authentication

Customers can:

* Register an account
* Log in securely
* Maintain an authenticated session
* Access protected account functionality

Authentication uses **NextAuth** with a Credentials provider and JWT-based sessions.

Passwords are stored as hashes rather than plaintext passwords.

---

# 💳 Secure Checkout & Payment

SofyCart integrates **Paystack** into the checkout process.

The payment architecture follows a server-controlled flow rather than exposing sensitive payment credentials to the browser.

### Checkout Flow

```text
Customer
   │
   ▼
Checkout Page
   │
   ▼
Payment Initialization
   │
   ▼
Paystack
   │
   ▼
Payment Completion
   │
   ▼
Payment Verification
   │
   ▼
Order Confirmation
   │
   ▼
Receipt
```

The application:

1. Collects the customer's checkout information.
2. Initializes a Paystack transaction.
3. Generates a unique payment reference.
4. Redirects the customer to Paystack.
5. Verifies the payment with Paystack.
6. Confirms the payment amount.
7. Updates the order status to `Paid`.
8. Provides the customer with order confirmation and receipt functionality.

The backend also checks that the amount returned by Paystack matches the order amount before marking the order as paid.

---

# 🧾 Order & Receipt System

SofyCart maintains orders and their associated order items in the MySQL database.

Customers can access their order information and receipt functionality.

Receipt functionality includes:

* Order details
* Customer information
* Purchased products
* Quantities
* Prices
* Total amount
* Payment information
* Printable receipt
* PDF receipt generation

---

# 👨‍💼 Administrator Dashboard

SofyCart contains a protected administration area separate from the normal customer experience.

Administrators can access:

* Dashboard
* Product management
* Add product
* Edit product
* Delete product
* Order management
* Individual order details
* User management
* User role management
* Low-stock information
* Recent orders
* Dashboard statistics

Administrative access is protected through server-side authorization.

The project includes dedicated authorization utilities such as `requireAdmin()` to restrict administrative operations.

---

# 📦 Product & Inventory Management

Administrators can create and maintain products with:

```text
Product
├── Name
├── Price
├── Image
├── Description
├── Category
└── Stock
```

Product creation validates:

* Required fields
* Positive product price
* Non-negative stock quantity
* Valid product image information

When an order is created, SofyCart checks product availability and decreases the corresponding stock quantities.

This makes inventory part of the actual order-processing flow rather than simply displaying a static stock number.

---

# ☁️ Cloudinary Image Management

Product images are managed using **Cloudinary**.

The administrator can upload product images through the protected upload API.

The image workflow is:

```text
Administrator
      │
      ▼
Product Form
      │
      ▼
Image Upload API
      │
      ▼
Cloudinary
      │
      ▼
Secure Image URL
      │
      ▼
Product Database
```

Only authenticated administrators can access the image upload operation.

The database stores the resulting image URL while Cloudinary handles the actual image hosting.

---

# 🔐 Authentication & Authorization

Authentication is implemented with **NextAuth** and the Prisma adapter.

The current authentication configuration uses:

* Credentials Provider
* Email/password authentication
* bcrypt password verification
* JWT session strategy
* Custom user ID in the JWT
* Custom user role in the JWT
* Server-side authentication checks
* Administrator authorization

The authentication configuration retrieves the user from Prisma, compares the submitted password against the stored password hash, and places the user's identity and role into the authentication token/session.

### Authorization Model

```text
                 SofyCart
                    │
          ┌─────────┴─────────┐
          │                   │
        USER                ADMIN
          │                   │
          ▼                   ▼
   Shopping Features    Administrative
                         Features
```

Normal users can access customer functionality.

Administrators receive additional access to protected administrative operations.

---

# 🗄️ Database Architecture

SofyCart uses **MySQL** with **Prisma ORM**.

The current production database is hosted on **Aiven**.

The Prisma schema currently models the core entities:

```text
User
 │
 └── Authentication / Roles

Product
 │
 └── Inventory

Order
 │
 └── OrderItem
       │
       └── Product
```

### Core Database Models

#### User

Stores:

* ID
* Name
* Email
* Password hash
* Role
* Creation date

#### Product

Stores:

* ID
* Name
* Price
* Image URL
* Description
* Category
* Stock

#### Order

Stores:

* Customer
* Email
* Total price
* Creation date
* Status
* Payment reference

#### OrderItem

Stores:

* Product
* Quantity
* Price
* Order relationship

The current Prisma schema uses MySQL as its datasource and maps the application's order, order-item, product, user and authentication-related models to the database.

---

# 🏗️ System Architecture

```text
                         ┌─────────────────────┐
                         │       Customer      │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    Next.js 16       │
                         │   App Router        │
                         └──────────┬──────────┘
                                    │
                    ┌───────────────┴────────────────┐
                    │                                │
                    ▼                                ▼
          ┌─────────────────┐              ┌─────────────────┐
          │ React Components│              │ Context State   │
          │ UI              │              │ Cart/Wishlist   │
          └────────┬────────┘              └─────────────────┘
                   │
                   ▼
          ┌─────────────────────┐
          │ Next.js Route       │
          │ Handlers / APIs     │
          └──────────┬──────────┘
                     │
                     ▼
             ┌───────────────┐
             │ Prisma ORM    │
             └───────┬───────┘
                     │
                     ▼
             ┌───────────────┐
             │ Aiven MySQL   │
             └───────────────┘


             External Services
             ─────────────────

             ┌───────────────┐
             │   Paystack    │
             │   Payments    │
             └───────────────┘

             ┌───────────────┐
             │  Cloudinary   │
             │    Images     │
             └───────────────┘

             ┌───────────────┐
             │    Vercel     │
             │   Deployment  │
             └───────────────┘
```

---

# 🧩 Application Architecture

The project follows a Next.js App Router structure.

```text
src/
│
├── app/
│   ├── about/
│   ├── admin/
│   ├── api/
│   ├── cart/
│   ├── checkout/
│   ├── contact/
│   ├── login/
│   ├── order-confirmation/
│   ├── payment-success/
│   ├── products/
│   ├── profile/
│   ├── register/
│   └── wishlist/
│
├── components/
│   ├── admin/
│   ├── profile/
│   ├── receipt/
│   └── ui/
│
├── context/
│   ├── AuthContext.tsx
│   ├── CartContext.tsx
│   ├── WishlistContext.tsx
│   └── checkoutContext.tsx
│
├── data/
│
├── generated/
│   └── prisma/
│
├── lib/
│   ├── admin.ts
│   ├── cloudinary.ts
│   ├── generateReceiptPDF.ts
│   ├── prisma.ts
│   ├── products.ts
│   ├── receiptPdf.ts
│   ├── requireAdmin.ts
│   └── uploadToCloudinary.ts
│
├── types/
│
└── auth.ts

prisma/
│
├── schema.prisma
├── seed.ts
├── check-admin.sql
└── promote-admin.sql

public/
│
screenshots/
```

The current source contains dedicated API handlers for products, registration, orders, Paystack initialization and verification, Cloudinary uploads, authentication, administrator user-role management, and order status operations.

---

# 🔌 API Architecture

SofyCart uses Next.js Route Handlers for backend operations.

Representative API areas include:

```text
/api/products
/api/products/[id]

/api/register

/api/orders
/api/orders/[id]
/api/orders/user
/api/orders/[id]/status

/api/paystack/initialize
/api/paystack/verify

/api/upload

/api/admin/users/role

/api/auth/[...nextauth]
```

This keeps the frontend and backend functionality within the same Next.js application while maintaining clear API boundaries.

---

# 🛠️ Technology Stack

## Frontend

* Next.js 16.2.9
* React 19
* TypeScript
* Tailwind CSS

## Backend

* Next.js Route Handlers
* Prisma ORM
* MySQL

## Authentication

* NextAuth.js
* Credentials Provider
* JWT Sessions
* bcryptjs
* Prisma Adapter

## Payments

* Paystack

## Image Storage

* Cloudinary

## PDF Generation

* jsPDF

## Deployment

* Vercel

## Database Hosting

* Aiven MySQL

---

# 📸 Screenshots

The repository contains screenshots demonstrating both customer and administrator experiences.

### Customer Experience

* Homepage
* Product details
* Cart
* Wishlist
* Checkout
* Receipt
* User profile

### Administrator Experience

* Admin dashboard
* Product management
* Product editing
* User management

Screenshots are available in the `screenshots/` directory.

---

# 🚀 Run SofyCart Locally

## 1. Clone the repository

```bash
git clone https://github.com/adeniyiabolarin/my-store-advance.git
```

## 2. Enter the project directory

```bash
cd my-store-advance
```

## 3. Install dependencies

```bash
npm install
```

## 4. Configure environment variables

Create:

```text
.env.local
```

Add the required variables:

```env
DATABASE_URL=

NEXTAUTH_SECRET=

PAYSTACK_PUBLIC_KEY=
PAYSTACK_SECRET_KEY=
PAYSTACK_CALLBACK_URL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

NEXTAUTH_URL=
```

**Never commit `.env.local` or production secrets to GitHub.**

## 5. Generate Prisma Client

```bash
npx prisma generate
```

## 6. Start the development server

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

---

# 🌍 Production Deployment

SofyCart is currently deployed on **Vercel**.

The production architecture uses:

```text
GitHub
   │
   ▼
Vercel
   │
   ├── Next.js Application
   │
   ├── API Route Handlers
   │
   └── Production Runtime
          │
          ├── Aiven MySQL
          ├── Paystack
          └── Cloudinary
```

The production application can be accessed through the live SofyCart deployment.

---

# 🧪 Production Status

SofyCart has been deployed and tested in its current production environment.

The currently verified application flow includes:

* Homepage loading
* Product retrieval
* Product detail pages
* Authentication/session requests
* Checkout
* Paystack initialization
* Order creation
* Paystack verification
* Payment-success flow
* Administrator product management
* Product editing
* Product image upload
* Cloudinary image retrieval

## Production logs show successful requests for the product API, Paystack initialization and verification, order creation, administrator product pages, product updates, and Cloudinary upload operations.

# 🎯 Engineering Goals

SofyCart was built as a practical full-stack project rather than simply a frontend demonstration.

The project demonstrates experience with:

* Modern React development
* Next.js App Router architecture
* TypeScript
* API development
* Database modeling
* Prisma ORM
* Authentication
* Authorization
* JWT sessions
* Password hashing
* Role-based access control
* Client-side state management
* E-commerce cart architecture
* Wishlist functionality
* Payment gateway integration
* Transaction verification
* Inventory management
* Cloud image storage
* PDF generation
* Responsive UI development
* Production deployment
* Debugging and deployment troubleshooting

---

# 🧠 Why SofyCart?

SofyCart was designed to demonstrate how the individual parts of a modern e-commerce application work together as one system.

Instead of treating authentication, products, payments, orders, inventory, images, and administration as isolated features, the project connects them through a complete application workflow.

For example:

```text
Product
   ↓
Shopping Cart
   ↓
Checkout
   ↓
Paystack
   ↓
Payment Verification
   ↓
Order
   ↓
Inventory Update
   ↓
Receipt
```

This gives the project practical full-stack depth beyond a simple product catalog.

---

# 🔮 Future Improvements

Potential future iterations may include:

* Product reviews
* Product ratings
* Advanced search
* Advanced filtering
* Coupons and discount codes
* Order tracking
* Email notifications
* Inventory alerts
* Expanded sales analytics
* Additional payment providers
* Customer support/chat functionality

These are future enhancements and are **not represented as currently implemented features**.

---

# 👨‍💻 About the Developer

## Adeniyi Abolarin

Mechanical Engineer transitioning into Full-Stack Software Engineering.

SofyCart represents a practical software engineering project built to demonstrate the ability to design, develop, integrate, debug, deploy, and maintain a modern full-stack web application.

The project combines engineering discipline with modern web technologies to solve a realistic e-commerce problem.

### Connect

* GitHub: `https://github.com/adeniyiabolarin`
* LinkedIn: `https://linkedin.com/in/mufutauabolarin`

---

# 📄 License

SofyCart is developed for educational, portfolio, and demonstration purposes.

---

# 🙏 Built With

SofyCart is powered by an ecosystem of modern technologies and services:

* Next.js
* React
* TypeScript
* Tailwind CSS
* Prisma
* MySQL
* NextAuth
* bcryptjs
* Paystack
* Cloudinary
* jsPDF
* Vercel
* Aiven

---

<div align="center">

# ⭐ SofyCart

### Your World of Smart Shopping

**Explore the live application and experience the complete e-commerce workflow.**

</div>
