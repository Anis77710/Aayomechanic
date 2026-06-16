# Aayo Mechanic

Vehicle Service Marketplace Platform for Kathmandu Valley.

## Project Structure

```
Aayomechanic/
├── backend/          Node.js + Express + MongoDB API
└── frontend/         React + Tailwind CSS web app
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env — add your MongoDB URI, Cloudinary keys, email config
npm install
npm run seed      # Seeds services catalogue + default admin account
npm run dev       # Starts server on http://localhost:5000
```

Default admin credentials after seeding:
- Email: `admin@aayomechanic.com`
- Password: `Admin@1234`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev       # Starts on http://localhost:3000
```

## Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT signing (use a long random string) |
| `CLOUDINARY_*` | Cloudinary account credentials for photo uploads |
| `EMAIL_*` | SMTP credentials for password reset emails |
| `CLIENT_URL` | Frontend URL (for password reset links) |

## API Endpoints

### Auth
| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Customer registration |
| POST | /api/auth/login | Customer/Admin login |
| POST | /api/auth/mechanic/register | Mechanic registration |
| POST | /api/auth/mechanic/login | Mechanic login |
| POST | /api/auth/forgot-password | Request password reset |
| PUT | /api/auth/reset-password/:token | Reset password |

### Vehicles (Customer)
| Method | Route | Description |
|---|---|---|
| GET | /api/vehicles | Get my vehicles |
| POST | /api/vehicles | Add vehicle |
| PUT | /api/vehicles/:id | Update vehicle |
| DELETE | /api/vehicles/:id | Delete vehicle |

### Bookings
| Method | Route | Description |
|---|---|---|
| POST | /api/bookings | Create booking (Customer) |
| GET | /api/bookings/my | My bookings (Customer) |
| GET | /api/bookings/mechanic | Mechanic's assigned bookings |
| PUT | /api/bookings/:id/status | Update status (Mechanic) |
| PUT | /api/bookings/:id/cancel | Cancel booking (Customer) |
| POST | /api/bookings/:id/photos | Upload service photos (Mechanic) |

### Emergency
| Method | Route | Description |
|---|---|---|
| POST | /api/emergency | Create emergency request (Customer) |
| PUT | /api/emergency/:id/accept | Accept emergency (Mechanic) |
| PUT | /api/emergency/location | Update mechanic location |

### Admin
| Method | Route | Description |
|---|---|---|
| GET | /api/admin/stats | Platform statistics |
| GET | /api/admin/bookings | All bookings |
| PUT | /api/admin/bookings/:id/assign | Assign mechanic |
| PUT | /api/admin/bookings/:id/cancel | Cancel booking |
| GET | /api/admin/mechanics | All mechanics |
| PUT | /api/admin/mechanics/:id/verify | Verify mechanic |
| GET | /api/admin/customers | All customers |

## User Roles

- **Customer** — Register, add vehicles, book services, track bookings, request emergency help, write reviews
- **Mechanic** — Register (pending verification), accept/reject jobs, update status, upload photos
- **Admin** — Verify mechanics, assign mechanics to bookings, view analytics, manage all bookings

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router v7, Axios
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs
- **Storage**: Cloudinary (service photos)
- **Email**: Nodemailer (password reset)
- **Hosting**: Vercel (frontend), Render (backend), MongoDB Atlas (database)
