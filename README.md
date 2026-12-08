# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B · 24CS108 · Batch B2

Patients register and sign in, book in-person or video visits, and filter or cancel their appointments. Doctors can update availability and move an appointment through check-in, consultation and completion via the API. The protected Doctor Panel is a lazy-loaded placeholder as specified.

## Run locally

Use Node.js 20 or newer and a running MongoDB 7.0+ server (local Community Server or Atlas). For local MongoDB, start the service and use `mongodb://127.0.0.1:27017/medislot`. For Atlas, create a database user, allow your client IP, and use the cluster connection string with `medislot` as its database. The backend creates the required indexes before accepting requests.

```bash
cd backend
npm ci
cp .env.example .env
```

Set `MONGO_URI` and `JWT_SECRET` in `backend/.env`. Generate a JWT secret with `openssl rand -hex 32`. The example uses port 4000. To create a doctor login, also set `DOCTOR_EMAIL` and `DOCTOR_PASSWORD` before seeding. Set these to unused credentials you choose.

```bash
npm run seed
npm start
```

The seed creates three doctor profiles, including one unavailable profile. `node server.js` is equivalent to `npm start` from `backend`. In a second terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:5173. Update `VITE_API_URL` if the API uses a different URL (include `/api/v1`). Use the patient sign-up screen to create a patient account. Never commit real `.env` files.

## API

Protected calls use `Authorization: Bearer <token>`. Send JSON for requests with bodies.

| Method | Path under `/api/v1` | Access | Body or result |
|---|---|---|---|
| POST | `/auth/register` | Public | `name, email, phone, password` |
| POST | `/auth/login` | Public | `email, password` → user and 1-hour JWT |
| GET | `/doctors` | Public | Doctor list, with `X-Cache` |
| PATCH | `/doctors/:id` | Doctor | Toggle availability |
| POST | `/appointments` | Patient | `doctorId, date, timeSlot, visitType` |
| GET | `/appointments/my` | Patient | Appointments with populated doctor names |
| PATCH | `/appointments/:id/cancel` | Patient owner | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | `status` identifying the next visit stage |

Use the MongoDB `_id` in route parameters. Booking dates are supplied as `YYYY-MM-DD`, stored at UTC midnight, and interpreted as clinic calendar dates in India. The eight slots run from 09:00 through 12:30 at 30-minute intervals.

The API reaches Richardson Maturity Model **Level 2** through resource URLs, HTTP methods and meaningful status codes.  
Level 3 would additionally require hypermedia controls for discovering next actions.

## Production bundle measurement

Run `npm run build` in `frontend`. The eager baseline used a static import for the same Doctor Panel on the same route. Vite 6.4.6 reported the following sizes.

| Build | Main JS | Main JS gzip | Doctor Panel |
|---|---:|---:|---|
| Eager import | 273.69 kB | 86.62 kB | In main bundle |
| React.lazy + Suspense | 274.63 kB | 87.12 kB | 0.46 kB (0.29 kB gzip), separate chunk |

The lazy-loading runtime adds more bytes to the main bundle than this small placeholder saves, while the panel code still downloads only on access.

## Cache timing and background processing

Measured end-to-end on localhost using Newman, the Postman collection runner. A doctor toggled availability before each MISS/HIT pair.

| GET /doctors | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS | 2 ms | 2 ms | 3 ms | 2.33 ms |
| HIT | 2 ms | 1 ms | 1 ms | 1.33 ms |

HIT averaged 1.00 ms faster in this local run because it avoided a MongoDB read.

On a successful save, the shared EventEmitter passes the appointment reference and visit details to the reminder listener. The listener awaits a simulated two-second SMS delay while the API returns 201. See the report for the measured ordering.

## Scaling to three API instances

Each instance would cache a separate doctor list, so local invalidation could leave two stale copies. Use a shared Redis cache with a TTL and shared invalidation.  
An in-process event can disappear when its instance restarts. Use a durable queue with idempotent reminder workers, ideally fed through a transactional outbox.  
Two instances can both pass the pre-check. Keep the MongoDB partial unique index on the slot and convert the losing write to 409. Cancelled appointments stay outside the unique constraint.  
Use shared persistence and JWT verification so the load balancer can route requests to any instance without sticky sessions.

## Implementation notes for viva

- The client derives the displayed fee during render. The server calculates the stored fee independently and ignores a submitted fee.
- Both filters use the same fetched array. Cancellation replaces a single card from the PATCH response, while a 401 clears the stored session.
- Conditional MongoDB writes make cancellation and status progression atomic. Each requested next status requires its predecessor in the database query.
- The partial unique index includes booked, checked-in, in-consultation and completed appointments. This lets a cancelled slot be booked again without removing the cancelled visit's history.
- Doctor availability is toggled atomically and invalidates the doctor list cache after the write.
