# Hotel Booking Platform — Backend

A scalable Node.js/Express + MongoDB backend for a hotel booking platform.

## Features

- **JWT Authentication** (access + refresh tokens, role-based access: user, hotel_owner, admin)
- **Hotels CRUD** with geo search, filtering, and full-text search
- **Rooms** with multiple room numbers per type
- **Availability Calendar** endpoint per room
- **Reservations** with automatic pricing, coupon application, and availability locking
- **Payments** via Stripe (payment intents + webhook)
- **Reviews & Ratings** (auto-aggregated hotel avgRating)
- **Coupons** (percent/fixed, expiry, usage limits)
- **Admin Panel API** (stats, user management, all reservations)
- **Image Upload** — local (Multer) or Cloudinary
- **Search & Filters** — text, price, city, star rating, geo
- **Pagination** — page/limit/sort on list endpoints
- **Notifications** — persisted + real-time via Socket.IO
- **Email Service** — Nodemailer (welcome, booking confirmation, reset)
- **Redis Cache** — response caching + invalidation
- **Docker** — Dockerfile + docker-compose (API, MongoDB, Redis)
- **Swagger** — API docs at `/api-docs`
- **Unit Testing** — Jest + Supertest + mongodb-memory-server

## Quick Start

```bash
cp .env.example .env
docker-compose up --build
```

API: http://localhost:5000  •  Docs: http://localhost:5000/api-docs

### Local (without Docker)

```bash
npm install
npm run dev
```

Requires MongoDB and Redis running locally (or update `.env`).

### Testing

```bash
npm test
```

## Project Structure

```
src/
├── config/         # swagger, redis, cloudinary
├── controllers/    # request handlers
├── middleware/     # auth, cache, upload, validate, errorHandler
├── models/         # Mongoose schemas
├── routes/         # Express routers (with Swagger JSDoc)
├── services/       # email, notifications
├── tests/          # Jest tests
├── utils/          # logger, AppError, apiFeatures, catchAsync
├── app.js
└── server.js
```

## Main Endpoints

| Method | Path                                | Description               |
|--------|-------------------------------------|---------------------------|
| POST   | /api/auth/register                  | Register                  |
| POST   | /api/auth/login                     | Login                     |
| GET    | /api/hotels?search=&city=&page=     | List hotels               |
| GET    | /api/hotels/nearby?lng=&lat=        | Geo search                |
| POST   | /api/hotels                         | Create (owner/admin)      |
| GET    | /api/rooms/:id/availability         | Availability calendar     |
| POST   | /api/reservations                   | Book a room               |
| POST   | /api/payments/intent/:reservationId | Stripe PaymentIntent      |
| POST   | /api/reviews/hotel/:hotelId         | Add review                |
| GET    | /api/coupons/validate/:code         | Validate coupon           |
| GET    | /api/admin/stats                    | Admin dashboard           |
| POST   | /api/upload/images                  | Upload images             |
| GET    | /api/notifications                  | My notifications          |

## License

MIT
