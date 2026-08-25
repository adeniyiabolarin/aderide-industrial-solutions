# ðŸ›’ SofyCart

### A Production-Oriented Full-Stack E-Commerce Platform

**SofyCart** is a full-stack e-commerce application built with **Next.js, React, TypeScript, Prisma, MySQL, NextAuth, Paystack, Cloudinary, Brevo, and Tailwind CSS**.

It connects customer shopping, authentication, checkout, payments, orders, inventory, receipts, administration, customer communication, and external services through one integrated application.

> ðŸŒ **Live Application:** https://sofycart.vercel.app
> ðŸ’³ **Payment Status:** Paystack is currently operating in **TEST mode** pending final deployed verification before LIVE activation.

---

## ðŸ“‘ Table of Contents

- [Core Features](#-core-features)
- [Customer Experience](#-customer-experience)
- [Authentication & Authorization](#-authentication--authorization)
- [Secure Checkout & Paystack Payments](#-secure-checkout--paystack-payments)
- [Payment Security](#-payment-security)
- [Orders, Inventory & Receipts](#-orders-inventory--receipts)
- [Admin & Customer Management](#-admin--customer-management)
- [Contact, Email & WhatsApp](#-contact-email--whatsapp)
- [Cloudinary Image Management](#ï¸-cloudinary-image-management)
- [Database Architecture](#ï¸-database-architecture)
- [System Architecture](#ï¸-system-architecture)
- [API Architecture](#-api-architecture)
- [Technology Stack](#ï¸-technology-stack)
- [Run SofyCart Locally](#-run-sofycart-locally)
- [Environment Variables](#-environment-variables)
- [Production Deployment](#-production-deployment)
- [Production-v1 Verification](#-production-v1-verification)
- [Engineering Concepts Demonstrated](#-engineering-concepts-demonstrated)
- [Future Improvements](#-future-improvements)
- [About the Developer](#-about-the-developer)

---

# ðŸš€ Core Features

SofyCart is more than a product catalogue or frontend demonstration.

It currently includes:

- ðŸ” User registration and authentication
- ðŸ‘¤ Customer accounts and order history
- ðŸ›ï¸ Product browsing
- ðŸ”Ž Product search, filtering, and sorting
- ðŸ›’ Shopping cart
- â¤ï¸ Wishlist
- ðŸ’³ Paystack payment processing
- ðŸ”’ Server-authoritative pricing and payment validation
- ðŸ”” Secure Paystack webhook implementation
- ðŸ“¦ Order creation and management
- ðŸ“‰ Inventory management
- ðŸ“ Persistent delivery information
- ðŸ§¾ Digital order receipts
- ðŸ–¨ï¸ Receipt printing
- ðŸ“„ PDF receipt generation
- ðŸ‘¨â€ðŸ’¼ Protected administrator dashboard
- ðŸ“Š Dashboard statistics
- ðŸ“¦ Product CRUD and inventory management
- ðŸ‘¥ User and customer management
- ðŸŽ¯ Customer-to-admin assignment
- ðŸ’¬ Customer communication history
- ðŸ“§ Brevo transactional email replies
- ðŸ“± WhatsApp communication preparation
- â˜ï¸ Cloudinary image hosting
- ðŸ—„ï¸ Prisma + MySQL persistence
- ðŸš€ Vercel deployment
- ðŸ—ƒï¸ Aiven production database hosting

---

# âœ¨ Customer Experience

## ðŸ›ï¸ Product Browsing

Customers can browse products containing:

```text
Product
â”œâ”€â”€ Name
â”œâ”€â”€ Price
â”œâ”€â”€ Description
â”œâ”€â”€ Category
â”œâ”€â”€ Image
â””â”€â”€ Available Stock
```

Products can be searched, filtered by category, sorted, and opened on dedicated product-detail pages.

---

## ðŸ›’ Shopping Cart

Customers can:

- Add products
- Remove products
- Increase or decrease quantities
- Update quantities
- Clear the cart
- Review totals before checkout

Cart data is associated with the authenticated customer locally, preventing different signed-in users on the same browser from unintentionally sharing the same cart state.

---

## â¤ï¸ Wishlist

Customers can save products to a personal wishlist independently of the shopping cart and remove them whenever required.

---

# ðŸ” Authentication & Authorization

SofyCart uses **NextAuth** with credential-based authentication and JWT sessions.

The authentication flow is approximately:

```text
Login Form
    â”‚
    â–¼
NextAuth Credentials Provider
    â”‚
    â–¼
Prisma User Lookup
    â”‚
    â–¼
bcrypt Password Verification
    â”‚
    â–¼
JWT
    â”‚
    â”œâ”€â”€ User ID
    â””â”€â”€ User Role
    â”‚
    â–¼
Authenticated Session
```

Passwords are stored as **hashes rather than plaintext passwords**.

## Authorization Model

```text
                    SofyCart
                       â”‚
             â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
             â”‚                   â”‚
             â–¼                   â–¼
           USER                ADMIN
             â”‚                   â”‚
             â–¼                   â–¼
      Customer Features     Customer Features
                            +
                            Protected Admin Features
```

Administrative operations are additionally protected through server-side authorization utilities such as:

```ts
requireAdmin()
```

---

# ðŸ’³ Secure Checkout & Paystack Payments

SofyCart integrates **Paystack** through a server-controlled payment architecture.

The browser does not determine the authoritative product price or payment amount.

## Checkout Flow

```text
Customer
   â”‚
   â–¼
Checkout Page
   â”‚
   â”‚ sends
   â”œâ”€â”€ Customer Name
   â”œâ”€â”€ Phone
   â”œâ”€â”€ Delivery Address
   â”œâ”€â”€ City
   â”œâ”€â”€ State
   â”œâ”€â”€ Product IDs
   â””â”€â”€ Quantities
   â”‚
   â–¼
SofyCart Server
   â”‚
   â”œâ”€â”€ Authenticates Customer
   â”œâ”€â”€ Retrieves Products from MySQL
   â”œâ”€â”€ Reads Database Prices
   â”œâ”€â”€ Validates Quantities
   â”œâ”€â”€ Checks Stock
   â”œâ”€â”€ Calculates Total
   â””â”€â”€ Generates Payment Reference
   â”‚
   â–¼
Paystack Initialization
   â”‚
   â–¼
Paystack Hosted Checkout
   â”‚
   â–¼
Customer Completes Payment
   â”‚
   â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
   â”‚                              â”‚
   â–¼                              â–¼
Browser Callback            Paystack Webhook
   â”‚                              â”‚
   â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                  â”‚
                  â–¼
       Shared Payment Finalizer
                  â”‚
                  â–¼
       Paystack Verify API
                  â”‚
                  â–¼
       Payment Integrity Checks
                  â”‚
                  â–¼
       Atomic Database Transaction
                  â”‚
                  â–¼
       Inventory Updated Once
                  â”‚
                  â–¼
              Order Paid
                  â”‚
                  â–¼
                Receipt
```

---

# ðŸ›¡ï¸ Payment Security

SofyCart follows one important principle:

> **The browser is not trusted as the authority for payment-sensitive information.**

For example, the customer effectively sends:

```text
Product ID
Quantity
```

The server performs:

```text
Product ID
    â”‚
    â–¼
Prisma
    â”‚
    â–¼
MySQL Product
    â”‚
    â”œâ”€â”€ Authoritative Price
    â””â”€â”€ Available Stock
    â”‚
    â–¼
Server Calculates Total
    â”‚
    â–¼
Paystack
```

Therefore, modifying frontend data cannot simply change a high-value product into a â‚¦1 payment.

## Server-Authoritative Controls

SofyCart:

1. Authenticates the customer server-side.
2. Strictly validates product IDs and quantities.
3. Retrieves products directly from MySQL.
4. Uses database prices.
5. Calculates the order total on the server.
6. Converts the total to kobo using safe integers.
7. Initializes Paystack with the server-calculated amount.
8. Stores the unique payment reference with the order.

The browser is **not authoritative** for:

```text
Authenticated Email
Product Price
Order Total
Paystack Amount
Payment Status
Inventory Finalization
```

---

## âœ… Independent Payment Verification

Reaching the payment-success page does not automatically prove that payment succeeded.

SofyCart independently calls Paystack's verification API and checks:

```text
Paystack Transaction
        â”‚
        â”œâ”€â”€ API verification succeeded
        â”œâ”€â”€ Payment status = success
        â”œâ”€â”€ Reference exactly matches
        â”œâ”€â”€ Currency = NGN
        â”œâ”€â”€ Amount is a valid integer in kobo
        â”œâ”€â”€ Amount exactly matches the order total
        â””â”€â”€ Customer email matches the order
        â”‚
        â–¼
Payment may be finalized
```

Payment amounts are compared in **kobo as integers**, avoiding unnecessary floating-point calculations.

---

## ðŸ”” Secure Paystack Webhook

SofyCart includes:

```text
/api/paystack/webhook
```

The webhook implements server-to-server payment notification.

```text
Paystack
   â”‚
   â–¼
POST Webhook
   â”‚
   â–¼
Read Exact Raw Request Body
   â”‚
   â–¼
Read x-paystack-signature
   â”‚
   â–¼
Generate HMAC-SHA512
   â”‚
   â–¼
Timing-Safe Signature Comparison
   â”‚
   â–¼
Signature Valid?
   â”‚
   â”œâ”€â”€ NO â†’ Reject
   â”‚
   â””â”€â”€ YES
          â”‚
          â–¼
      Parse JSON
          â”‚
          â–¼
      charge.success?
          â”‚
          â”œâ”€â”€ NO â†’ Acknowledge
          â”‚
          â””â”€â”€ YES
                 â”‚
                 â–¼
         Shared Finalizer
                 â”‚
                 â–¼
         Paystack Verify API
```

The webhook event itself is **not accepted as the sole proof of payment**.

The transaction is independently verified with Paystack before any order or inventory finalization occurs.

---

## â™»ï¸ Idempotent Payment Processing

Repeated payment verification must not reduce stock multiple times.

```text
First Valid Verification
        â”‚
        â–¼
Inventory Updated
        â”‚
        â–¼
Order â†’ Paid
```

If the same transaction is processed again:

```text
Order Already Paid
        â”‚
        â–¼
Return Success
        â”‚
        â–¼
Inventory Unchanged
```

This makes the payment finalization **idempotent**.

---

# ðŸ“¦ Orders, Inventory & Receipts

## Atomic Inventory Finalization

Inventory finalization takes place inside a Prisma database transaction.

```text
Pending Order
     â”‚
     â–¼
Atomic Claim
     â”‚
     â–¼
ProcessingPayment
     â”‚
     â–¼
Load Persisted OrderItems
     â”‚
     â–¼
Validate Persisted Data
     â”‚
     â–¼
Recalculate Order Total
     â”‚
     â–¼
Check Stock >= Quantity
     â”‚
     â–¼
Decrease Stock
     â”‚
     â–¼
Mark Order Paid
     â”‚
     â–¼
COMMIT
```

If a critical operation fails:

```text
ROLLBACK
```

This prevents partially finalized orders and partial inventory changes.

---

## ðŸ“ Delivery Information

New orders persist:

```text
Customer Name
Authenticated Email
Phone
Delivery Address
City
State
```

Relevant Prisma fields include:

```prisma
phone           String?
deliveryAddress String? @db.Text
city            String?
state           String?
```

They remain nullable at database level so historical orders created before this feature remain compatible.

---

## ðŸ§¾ Receipts

Order receipts include:

- Order number
- Order date
- Payment status
- Customer information
- Delivery information
- Purchased products
- Quantities
- Unit prices
- Line totals
- Grand total
- Printable receipt
- PDF receipt generation

---

# ðŸ‘¨â€ðŸ’¼ Admin & Customer Management

SofyCart provides a protected administration area.

```text
Admin Dashboard
â”‚
â”œâ”€â”€ Dashboard Statistics
â”œâ”€â”€ Product Management
â”œâ”€â”€ Inventory
â”œâ”€â”€ Orders
â”œâ”€â”€ Order Details
â”œâ”€â”€ Customers
â”œâ”€â”€ Customer Assignments
â”œâ”€â”€ Customer Communications
â”œâ”€â”€ Contact Messages
â””â”€â”€ User Role Management
```

Administrators can:

- Add, edit, and delete products
- Manage inventory
- Review orders
- Update order statuses
- View persisted delivery information
- Manage users and roles
- View customers
- Assign customers to administrators
- Record customer communication
- Review contact messages

---

## ðŸ“Š Dashboard Information

The administration dashboard provides information such as:

```text
Total Products
Total Orders
Total Customers
Pending Orders
Revenue
Inventory Value
Low-Stock Products
Recent Orders
```

---

## ðŸ‘¥ Customer Management

SofyCart includes CRM-style customer functionality.

```text
Customer
   â”‚
   â–¼
Customer Assignment
   â”‚
   â–¼
Assigned Administrator
   â”‚
   â–¼
Customer Communication
   â”‚
   â–¼
Communication History
```

This provides a foundation for managing customer relationships beyond the basic purchase workflow.

---

# ðŸ“© Contact, Email & WhatsApp

Customers can submit contact messages containing:

```text
Name
Email
WhatsApp Number
Subject
Message
```

Messages are persisted in MySQL.

## ðŸ“§ Brevo Email Replies

Administrators can reply to customer contact messages through Brevo.

```text
Administrator
      â”‚
      â–¼
Admin Contact Page
      â”‚
      â–¼
/api/admin/contacts/reply
      â”‚
      â–¼
Authorization
      â”‚
      â–¼
Brevo API
      â”‚
      â–¼
Customer Email
```

The Brevo API key remains server-side.

```text
BREVO_API_KEY
```

must never be exposed to frontend JavaScript or committed to GitHub.

---

## ðŸ“± WhatsApp Communication

SofyCart also supports preparation and recording of WhatsApp customer communication through the administration workflow.

---

# â˜ï¸ Cloudinary Image Management

Product images are stored using **Cloudinary**.

```text
Administrator
      â”‚
      â–¼
Product Form
      â”‚
      â–¼
Protected Upload API
      â”‚
      â–¼
Cloudinary
      â”‚
      â–¼
Hosted Image URL
      â”‚
      â–¼
Product Record
```

MySQL stores the resulting image URL while Cloudinary manages the image file itself.

---

# ðŸ—„ï¸ Database Architecture

SofyCart uses **Prisma ORM** with **MySQL**.

Production MySQL is hosted on **Aiven**.

Development and production databases are intentionally separated:

```text
LOCAL DEVELOPMENT
        â”‚
        â–¼
Local MySQL
        â”‚
        â–¼
my_store


PRODUCTION
        â”‚
        â–¼
Aiven MySQL
        â”‚
        â–¼
sofycart_production
```

This separation reduces the risk of development operations accidentally modifying production data.

---

## Core Data Relationships

```text
User
 â”‚
 â”œâ”€â”€ Authentication
 â”œâ”€â”€ Role
 â”œâ”€â”€ CustomerAssignment
 â””â”€â”€ CustomerCommunication
 â”‚
 â–¼
Order
 â”‚
 â””â”€â”€ OrderItem
        â”‚
        â–¼
      Product


ContactMessage
      â”‚
      â–¼
ContactMessageReply
```

---

## Important Models

### User

```text
ID
Name
Email
Password Hash
Role
Created At
```

### Product

```text
ID
Name
Price
Image
Description
Category
Stock
```

### Order

```text
ID
Customer
Authenticated Email
Phone
Delivery Address
City
State
Total Price
Created At
Status
Payment Reference
```

### OrderItem

```text
Order ID
Product ID
Quantity
Price
```

Additional application models support authentication, customer assignments, customer communications, contact messages, and replies.

---

# ðŸ—ï¸ System Architecture

```text
                         â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                         â”‚       Customer       â”‚
                         â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                    â”‚
                                    â–¼
                         â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                         â”‚      Next.js 16      â”‚
                         â”‚      App Router      â”‚
                         â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                    â”‚
                  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                  â”‚                                   â”‚
                  â–¼                                   â–¼
        â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”              â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
        â”‚ React Components  â”‚              â”‚ Context / State  â”‚
        â”‚ Pages / UI        â”‚              â”‚ Cart / Wishlist  â”‚
        â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜              â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                  â”‚
                  â–¼
        â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
        â”‚ Next.js Route Handlers â”‚
        â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                     â”‚
             â”Œâ”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
             â”‚                  â”‚
             â–¼                  â–¼
      â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”      External Services
      â”‚ Prisma ORM   â”‚
      â””â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”˜
             â”‚
             â–¼
      â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
      â”‚ Aiven MySQL  â”‚
      â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜


External Services
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

Paystack    â†’ Payments
Cloudinary  â†’ Product Images
Brevo       â†’ Transactional Email
Vercel      â†’ Application Hosting
```

---

# ðŸ”Œ API Architecture

SofyCart uses **Next.js Route Handlers** as its backend API layer.

Representative endpoints include:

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
/api/paystack/webhook

/api/contact

/api/admin/contacts/reply
/api/admin/contacts/whatsapp/prepare
/api/admin/contacts/whatsapp/confirm

/api/admin/customers/[id]
/api/admin/customers/admins
/api/admin/customers/assign
/api/admin/customers/assignment
/api/admin/customers/communication
/api/admin/customers/communications

/api/admin/users/role

/api/upload

/api/auth/[...nextauth]
```

This keeps frontend and backend functionality inside the same Next.js application while maintaining clear HTTP/API boundaries.

---

# âš™ï¸ Understanding the Backend

A simplified SofyCart request flow is:

```text
Browser
   â”‚
   â–¼
Next.js
   â”‚
   â–¼
API Route Handler
   â”‚
   â–¼
Node.js Runtime
   â”‚
   â–¼
Prisma Client
   â”‚
   â–¼
MySQL
```

### Next.js

Provides routing, pages, server components, API Route Handlers, rendering, and the overall application architecture.

### Node.js

Provides the runtime environment in which SofyCart's server-side JavaScript and TypeScript execute.

### Prisma

Provides the database-operation interface used by the application to create, retrieve, update, and delete relational data.

### MySQL

Stores persistent application data.

---

# ðŸ› ï¸ Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 |
| UI | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Server Runtime | Node.js |
| ORM | Prisma |
| Database | MySQL |
| Authentication | NextAuth |
| Password Verification | bcryptjs |
| Payments | Paystack |
| Image Hosting | Cloudinary |
| Email | Brevo |
| PDF Receipts | jsPDF |
| Deployment | Vercel |
| Production Database | Aiven MySQL |

---

# ðŸš€ Run SofyCart Locally

## 1. Clone the Repository

```bash
git clone https://github.com/adeniyiabolarin/my-store-advance.git
```

## 2. Enter the Project

```bash
cd sofycart
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Configure Environment Variables

Create:

```text
.env.local
```

Example:

```env
DATABASE_URL=

NEXTAUTH_SECRET=
NEXTAUTH_URL=

PAYSTACK_PUBLIC_KEY=
PAYSTACK_SECRET_KEY=
PAYSTACK_CALLBACK_URL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

BREVO_API_KEY=
EMAIL_FROM=
EMAIL_FROM_NAME=SofyCart
```

Never commit real secrets to GitHub.

## 5. Generate Prisma Client

```bash
npx prisma generate
```

## 6. Run the Application

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Local development uses:

```text
localhost
   â”‚
   â–¼
my_store
```

---

# ðŸ”‘ Environment Variables

Sensitive values such as:

```text
DATABASE_URL
NEXTAUTH_SECRET
PAYSTACK_SECRET_KEY
CLOUDINARY_API_SECRET
BREVO_API_KEY
```

must remain server-side.

Use:

```text
LOCAL DEVELOPMENT
.env.local
```

and:

```text
PRODUCTION
Vercel Environment Variables
```

Secret values must never be committed to GitHub or exposed through client-side JavaScript.

---

# ðŸ—ƒï¸ Prisma Migrations

SofyCart uses Prisma migrations to preserve database schema history.

The Production-v1 migration state includes:

```text
product.description â†’ TEXT

order.phone
order.deliveryAddress
order.city
order.state
```

Both:

```text
Local MySQL â†’ my_store
```

and:

```text
Aiven MySQL â†’ sofycart_production
```

have been brought to the corresponding Production-v1 migration state.

---

# ðŸŒ Production Deployment

```text
GitHub
   â”‚
   â–¼
Vercel
   â”‚
   â–¼
Next.js Production Application
   â”‚
   â”œâ”€â”€ Aiven MySQL
   â”œâ”€â”€ Paystack
   â”œâ”€â”€ Cloudinary
   â””â”€â”€ Brevo
```

Production secrets are configured through:

```text
Vercel
   â”‚
   â–¼
Project Settings
   â”‚
   â–¼
Environment Variables
```

They are never committed to the repository.

---

# ðŸ§ª Production-v1 Verification

Production-v1 has undergone the following development and verification work:

```text
Prisma Schema Validation          âœ…
Prisma Client Generation          âœ…
TypeScript Verification           âœ…
Next.js Production Build          âœ…
Git Diff Validation               âœ…

Local Database Migration          âœ…
Aiven Production Migration        âœ…

Paystack TEST Payments            âœ…
High-Value TEST Transaction       âœ…
Payment Amount Verification       âœ…
Idempotency Verification          âœ…
Inventory Finalization Test       âœ…

Delivery Data Persistence         âœ…
Admin Functionality Testing       âœ…
Contact Form Testing              âœ…
Brevo Integration                 âœ…
```

A successful TEST transaction of:

```text
â‚¦1,590,000
```

was processed during payment validation.

The remaining payment release activity is the final **deployed TEST-mode verification** before deliberate Paystack LIVE activation.

---

# ðŸŽ¯ Engineering Concepts Demonstrated

SofyCart demonstrates practical experience with:

- React and component-based UI development
- Next.js App Router
- TypeScript
- Node.js server execution
- REST-style API design
- MySQL
- Prisma ORM
- Relational database modelling
- Database migrations
- Authentication
- Authorization
- JWT sessions
- Password hashing
- Role-based access control
- React Context state management
- Shopping-cart architecture
- Wishlist management
- Payment gateway integration
- Server-authoritative pricing
- Payment verification
- HMAC-SHA512 webhook authentication
- Idempotent transaction processing
- Database transactions
- Atomic inventory updates
- Product image hosting
- Transactional email
- Customer-management workflows
- PDF generation
- Environment separation
- Production deployment
- Debugging and deployment troubleshooting

---

# ðŸ§  Why SofyCart?

SofyCart was built to demonstrate how the major parts of a modern e-commerce application work together as **one system**.

```text
Product
   â”‚
   â–¼
Cart
   â”‚
   â–¼
Checkout
   â”‚
   â–¼
Server Validation
   â”‚
   â–¼
Paystack
   â”‚
   â–¼
Payment Verification
   â”‚
   â–¼
Order
   â”‚
   â–¼
Inventory
   â”‚
   â–¼
Receipt
   â”‚
   â–¼
Customer Relationship
```

A product is connected to inventory.

A payment is connected to an authenticated customer and order.

An order is connected to persisted products and delivery information.

Authentication is connected to authorization.

Customer contact is connected to administration and communication.

This integrated workflow gives SofyCart practical full-stack depth beyond a simple frontend product catalogue.

---

# ðŸ”® Future Improvements

Production-v1 deliberately has a defined scope.

Potential future iterations may include:

- Inventory reservation and automatic expiration
- Advanced refund automation
- Product reviews and ratings
- Discount coupons
- Order tracking
- Advanced search and filtering
- Expanded analytics
- Automated inventory alerts
- Additional payment providers
- Business-domain transactional email
- Advanced CRM automation

These are future improvements and are **not represented as currently implemented Production-v1 features**.

---

# ðŸ‘¨â€ðŸ’» About the Developer

## Mufutau Adeniyi Abolarin

**Mechanical Engineer | Full-Stack Developer**

SofyCart is a practical full-stack project demonstrating the ability to design, develop, integrate, test, debug, secure, deploy, and maintain a modern web application.

The project combines an engineering background with modern software-development practices to solve a realistic e-commerce problem.

### Connect

**GitHub**
https://github.com/adeniyiabolarin

**LinkedIn**
https://linkedin.com/in/mufutauabolarin

**Live Application**
https://sofycart.vercel.app

---

# ðŸ“„ License

SofyCart is currently maintained as an educational, portfolio, and practical e-commerce development project.

---

<div align="center">

# â­ SofyCart

### Your World of Smart Shopping

**A practical full-stack e-commerce application connecting customers, products, payments, inventory, orders, administration, and communication through one integrated system.**

</div>

