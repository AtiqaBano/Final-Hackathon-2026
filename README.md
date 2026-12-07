# Sahulat — Everyday Services, Simplified

A full-stack service booking platform that connects customers with trusted service providers for everyday home and personal services.

Sahulat makes it easier to discover services, book appointments, track bookings, manage wallet payments, and stay updated through real-time notifications.

## Live Demo

- **Frontend:** https://final-hackathon-2026-fqw9.vercel.app/
- **Backend API:** https://final-hackathon-2026-one.vercel.app/
- **GitHub Repository:** https://github.com/AtiqaBano/Final-Hackathon-2026

## Overview

Sahulat is a MERN-based web application with three dedicated user roles:

- **Customer:** Explore services, create bookings, track service progress, and manage wallet payments.
- **Provider:** Manage assigned bookings and update service statuses.
- **Admin:** Manage provider applications, oversee bookings, and monitor platform activity.

## Key Features

### Authentication & Authorization
- Secure registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Separate Customer, Provider, and Admin dashboards
- Admin invitation code

### Service Booking Management
- Browse available services
- Create service bookings
- Unique tracking numbers
- Booking lifecycle management
- Booking status history
- Provider assignment
- Booking ownership and access protection

### Booking Status Tracking

Bookings move through the following stages:

`Requested → Accepted → On the way → In Progress → Completed`

Customers can also cancel their bookings.

### Provider Management
- Provider application system
- Admin approval and rejection workflow
- Provider dashboard
- Assigned booking management
- Service status updates
- Verified provider management

### Real-Time Notifications
- Socket.IO integration
- JWT-authenticated socket connections
- User-specific notification delivery
- Real-time booking notifications
- Notification history
- Unread notification count
- Mark notifications as read

### Wallet & Payments
- Simulated wallet payment system
- Payment records and history
- Idempotency protection
- Booking payment status
- Individual payment receipts
- Receipt printing

### Admin Dashboard
- Platform overview and statistics
- Provider application management
- Approve or reject provider applications
- Booking management
- Provider assignment
- Search and management tools

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Requests | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Real-Time | Socket.IO |
| Icons | Lucide React |
| Deployment | Vercel |

## Project Structure

```text
Sahulat/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seedServices.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AtiqaBano/Final-Hackathon-2026.git
cd Final-Hackathon-2026
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure your MongoDB connection, JWT secret, client URL, and other required environment variables according to the backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file with the API URL required by the frontend configuration.

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Open the local frontend URL displayed by Vite in your browser.

## Environment Variables

For security reasons, actual `.env` files containing database credentials, JWT secrets, or other private information must never be committed to GitHub.

Use `.env.example` files containing variable names and placeholder values to document the required configuration.

Add actual production environment variables through the respective Vercel project settings.

## Security

- Passwords are hashed before storage.
- Protected routes require authentication.
- Role-based authorization restricts access.
- Booking ownership is checked on protected operations.
- Socket connections require JWT authentication.
- Private environment variables are not included in the repository.

## Deployment

Sahulat is deployed using Vercel.

- Frontend: https://final-hackathon-2026-fqw9.vercel.app/
- Backend: https://final-hackathon-2026-one.vercel.app/

## Project Purpose

Sahulat was developed as a full-stack web application project for Saylani Mass IT Training's Modern Web & App Development program.

The project demonstrates authentication, role-based access, service booking workflows, provider management, real-time communication, and simulated wallet payments.
