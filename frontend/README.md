# Sahulat — Everyday Services, Simplified

A full-stack service booking platform that connects customers with trusted service providers for everyday home and personal services.

Sahulat makes it easier to discover services, book appointments, track bookings, manage payments, and stay updated through real-time notifications.

## Overview

Sahulat is a MERN-based web application designed to simplify everyday service management through three dedicated user roles:

- **Customer:** Explore services, create bookings, track service progress, and manage wallet payments.
- **Provider:** Manage assigned bookings and update service statuses.
- **Admin:** Manage provider applications, oversee bookings, and monitor platform activity.

## Key Features

### Authentication & Authorization
- Secure user registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Separate Customer, Provider, and Admin dashboards
- Admin invitation code for administrative registration

### Service Booking Management
- Browse available services
- Create and manage service bookings
- Unique booking tracking numbers
- Booking lifecycle management
- Booking status history
- Provider assignment
- Booking ownership and access protection

### Booking Status Tracking

Bookings move through the following stages:

`Requested → Accepted → On the way → In Progress → Completed`

Customers can also have their bookings marked as Cancelled.

### Provider Management
- Provider application system
- Admin approval and rejection workflow
- Provider dashboard
- Assigned booking management
- Service status updates

### Real-Time Notifications
- Socket.IO integration
- Real-time booking notifications
- User-specific notification delivery
- Notification history
- Unread notification count
- Mark notifications as read

### Wallet & Payments
- Simulated wallet payment system
- Payment records
- Transaction handling
- Idempotency protection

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
| Deployment | Vercel (planned) |

## Project Structure

```text
Sahulat/
│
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