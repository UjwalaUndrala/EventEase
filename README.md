# EventEase – College Event Discovery & Management Platform

**EventEase** is a full-stack MERN web application designed to simplify how students discover, explore, and register for college events. It provides a centralized platform for managing hackathons, workshops, symposiums, coding competitions, and cultural events.

The platform connects students, event organizers, and administrators through a role-based system that makes event discovery and management easier and more organized.

## Key Features

### Student
- Browse and explore available college events.
- View detailed event information.
- Register for events.
- Track personal event registrations.
- Manage profile and account settings.

### Organizer
- Apply for organizer access.
- Create and manage events.
- Edit and update event details.
- View registered participants.
- Manage event-related activities.

### Administrator
- Access the admin dashboard.
- Review and approve or reject organizer applications.
- Manage users and platform activities.
- Review and manage event approvals.

### Additional Features
- JWT-based authentication and authorization.
- Role-based access control.
- Password hashing for secure authentication.
- Event registration management.
- Notification functionality.
- Email service integration.
- PDF certificate generation.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Notifications | React Hot Toast, backend notification services |
| Charts | Recharts |
| Icons | Lucide React |
| PDF Generation | PDFKit |

## Application Architecture

EventEase follows a client-server architecture.

```text
EventEase/
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── server/                 # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run EventEase locally.

### Prerequisites

Make sure you have the following installed:

- Node.js (v18 or later)
- npm
- MongoDB Community Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/UjwalaUndrala/EventEase.git
cd EventEase
```

### 2. Backend Setup

```bash
cd server
npm install
```

Configure your backend environment variables using the required keys from your server configuration. Keep credentials and secrets private.

Then start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on:

`http://localhost:5173`

### 4. Backend Health Check

Check whether the backend is running:

`http://localhost:5000/api/health`

Make sure MongoDB is running and the backend environment configuration is correct.

## Security

- Sensitive environment variables are excluded using `.gitignore`.
- Passwords are hashed before storage.
- JWT is used for authentication.
- Protected routes restrict access based on user roles.

## Future Enhancements

- Online event payment integration.
- QR-based attendance tracking.
- Live deployment and cloud database integration.
- Enhanced analytics and event recommendations.

## Project Status

**Development Status:** Functional local application.

The frontend and backend are integrated and run locally.

## Author

**Ujwala Undrala**

B.Tech – Computer Science and Engineering (AI & ML)

GitHub: [UjwalaUndrala](https://github.com/UjwalaUndrala)

---

*Built to make college event discovery and management simpler and more accessible.*