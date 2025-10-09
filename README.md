# 🚴 SwiftRider Backend

SwiftRider is a logistics and delivery management backend built with **Node.js**, **Express**, and **MongoDB**.  
It enables **customers** to request deliveries, **riders** to accept and track deliveries, and **admins** to manage users and analytics.  
It includes **mock payment integration (Paystack Sandbox)**, **real-time location tracking**, and **email notifications via SendGrid**.

---

## ✨ Features

- 👤 **User Authentication & Roles** (Customer, Rider, Admin)
- 📦 **Delivery Management** (request, accept, in-progress, completed)
- 💳 **Paystack Sandbox Payment Integration** (secure test checkout)
- 📍 **Rider Location Tracking** (coordinates + address)
- 🔔 **Email Notifications via SendGrid**
- 📜 **Delivery History** for customers and riders
- 🔒 **Role-based Access Control (RBAC)**
- 🧾 **Automatic Payment Verification (after 60s)**
- 🌐 **Render Deployment Ready**

---

## 🛠️ Tech Stack

- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT Authentication**
- **Paystack API (Sandbox Mode)**
- **SendGrid Email Service**
- **Render Hosting**
- **Postman API Documentation**

---

## 🚀 Getting Started

### 1. Clone the Repo

```bash
git clone https://github.com/sanidevelop/swiftrider-backend.git
cd swiftrider-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file in your project root and add the following:

```env
PORT=5000
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key

PAYSTACK_BASE=https://api.paystack.co
PAYSTACK_SECRET_KEY=your-paystack-test-secret-key
USE_PAYSTACK=true
APP_URL=https://swiftrider-backend.onrender.com
CLIENT_URL=http://localhost:3000
API_BASE_URL=https://swiftrider-backend.onrender.com

SENDGRID_API_KEY=your-sendgrid-api-key
FROM_EMAIL=your-verified-sendgrid-email
```

### 4. Run Locally

```bash
npm start
```

Your server will start on **http://localhost:5000**

---

## 📡 API Endpoints

### 🔑 Auth

#### Register
`POST /auth/register`

```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "customer"
}
```

#### Login
`POST /auth/login`

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

---

### 👤 Users

#### Update Location (Rider)
`PUT /users/me/location`

```json
{
  "address": "Refinery Junction, Warri",
  "coords": [5.7612, 6.1203]
}
```

---

### 📦 Deliveries

#### Create Delivery (Customer)
`POST /deliveries`

```json
{
  "pickup": "Refinery Junction, Warri",
  "dropoff": "Effurun Roundabout, Warri",
  "packageDetails": "Medium Box, fragile items",
  "cost": 12000
}
```

#### Accept Delivery (Rider)
`PUT /deliveries/:id/accept`

#### Mark as In-Progress (Rider)
`PUT /deliveries/:id/in-progress`

#### Mark as Completed (Rider)
`PUT /deliveries/:id/complete`

#### Track Delivery (Customer)
`GET /deliveries/:id/track`

```json
{
  "deliveryId": "64fc3b7d...",
  "status": "in-progress",
  "rider": {
    "_id": "64fc21ee...",
    "fullName": "Jane Rider",
    "location": {
      "type": "Point",
      "coordinates": [5.7632, 6.1250],
      "address": "Airport Road, Warri"
    }
  }
}
```

---

### 💳 Payments (Paystack Sandbox Integration)

Customers can pay for deliveries using the Paystack Sandbox environment.  

#### Initialize Payment  
`POST /payments/initialize`

**Body**
```json
{
  "deliveryId": "64fc3b7d..."
}
```

**Response**
```json
{
  "message": "Payment initialized successfully",
  "authorization_url": "https://checkout.paystack.com/t74s9j88747zh88",
  "reference": "paystack_ref_12345"
}
```

> 💡 **To make payment:**  
> Hover on the `authorization_url` in the response then click on 'Follow Link' or copy-paste it into your browser.  
> This opens Paystack’s **sandbox checkout page**.

Use these **Paystack test card details**:
```
Card Number: 4084 0840 8408 4081
Expiry: Any future date
CVV: 408
PIN: 1234
OTP: 123456
```

After successful payment:
- Paystack redirects to the callback URL (mock route).
- The system **auto-verifies** payment within **60 seconds**.
- Delivery’s `paymentStatus` becomes `paid`.

---

## ✉️ Email Notifications (SendGrid)

Customers automatically receive mock or real emails when:
- A rider **accepts** their delivery.
- The package is **picked up (in-progress)**.
- The package is **delivered (completed)**.

These are handled via `notificationService.js` and `emailService.js`.  
If SendGrid API key is not provided, emails are logged in the console.

---

## 🧾 Database Schema (Diagram + Seed Files)

### ER Diagram
```mermaid
erDiagram
    USER {
        string _id
        string fullName
        string email
        string password
        string role
        object location
    }

    DELIVERY {
        string _id
        string customerId
        string riderId
        object pickup
        object dropoff
        string status
        number cost
        string paymentStatus
    }

    PAYMENT {
        string _id
        string deliveryId
        string customerId
        number amount
        string status
    }

    USER ||--o{ DELIVERY : "creates"
    USER ||--o{ PAYMENT : "makes"
    DELIVERY ||--|{ PAYMENT : "linked to"
```

### Seed File
Run this command to populate the database with sample data:
```bash
node seeds/seed.js
```

---

## 🧪 Testing with Postman

1. Import the Postman collection:  
   [SwiftRider Postman Documentation](https://sanijonathanenemona.postman.co/workspace/Sani-Jonathan-Enemona's-Workspa~b842ef05-1f0c-4985-8928-57c9c9a1bd51/collection/46156548-c8d697ef-f053-4351-89af-2184abe983e0?action=share&source=copy-link&creator=46156548)
2. Set environment variable:  
   `baseUrl = https://swiftrider-backend.onrender.com`
3. Add Authorization header:  
   `Authorization: Bearer <token>`

---

## 🌍 Deployment on Render

**Steps:**
1. Push your code to GitHub.
2. Create a new web service on [Render.com](https://render.com).
3. Connect your repository.
4. Add environment variables under **Environment → Environment Variables**.
5. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
6. Deploy and copy your live URL.

---

## 👨‍💻 Author

Developed by **Sani Jonathan Enemona**  
Backend Capstone Project — *KodeCamp*  

📧 [sanij667@gmail.com](mailto:sanij667@gmail.com)  
🌐 [GitHub: @sanidevelop](https://github.com/sanidevelop)

---

### 🏁 Summary

SwiftRider Backend provides a robust and scalable delivery API with:
✅ Role-based authentication  
✅ Delivery workflow management  
✅ Paystack payment integration  
✅ SendGrid notifications  
✅ MongoDB persistence  
✅ Render deployment ready  

Contributions, issues, and feature requests are welcome 🚀
