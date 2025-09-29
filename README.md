# 🚴 SwiftRider Backend

SwiftRider is a dispatch rider platform's backend REST API for a parcel delivery service where **customers** can request deliveries, **riders** accept and update delivery status, and **admins** manage the system.
The project is built with **Node.js, Express, MongoDB, and JWT Authentication**.

---

## ✨ Features

* 👤 **User Authentication & Roles** (Customer, Rider, Admin)
* 📦 **Delivery Management** (request, accept, in-progress, completed)
* 💳 **Payment Mocking** (ensures exact cost is paid)
* 📍 **Rider Location Tracking** (with coordinates + address)
* 🔔 **Mock Notifications** (email/SMS placeholders)
* 📜 **Delivery History** for customers and riders
* 🔒 **Role-based Access Control (RBAC)**

---

## 🛠️ Tech Stack

* **Node.js** + **Express.js**
* **MongoDB** + **Mongoose**
* **JWT Authentication**
* **Render Deployment**
* **Postman API Documentation**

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

Create a `.env` file in the root:

```
PORT=5000
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key
```

### 4. Run Locally

```bash
npm start
```

The server runs at `http://localhost:5000`

---

## 📡 API Endpoints (with Examples)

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

**Response**

```json
{
  "token": "jwt-token-here",
  "user": {
    "_id": "64fc2a9e...",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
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

**Response**

```json
{
  "message": "Location updated",
  "location": {
    "type": "Point",
    "coordinates": [5.7612, 6.1203],
    "address": "Refinery Junction, Warri"
  }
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

#### Track Delivery (Customer)

`GET /deliveries/:id/track`

**Response**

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

### 💳 Payments

#### Make Payment

`POST /payments/:deliveryId`

```json
{
  "amount": 12000
}
```

**Response**

```json
{
  "_id": "64fc4d2e...",
  "deliveryId": "64fc3b7d...",
  "customerId": "64fc2a9e...",
  "amount": 12000,
  "status": "success"
}
```

---

## 🧪 Testing with Postman

* Import `SwiftRider.postman_collection.json`
* Use environment variable `{{baseUrl}}` for easy switching between local and deployed server
* Authenticate with `Bearer <token>` in headers

---

## 🌍 Deployment on Render

* Repo connected to Render
* Build Command: `npm install`
* Start Command: `npm start`
* Set environment variables in Render Dashboard

---

## 👨‍💻 Author

Developed by **Sani Jonathan Enemona** as a backend capstone project(KodeCamp).
Contributions, issues, and feature requests are welcome 🚀
