# ⚡ ApexAPI

> An enterprise-grade Node.js + Express boilerplate featuring Clean Architecture, JWT Authentication, Role-Based Access Control, and full Swagger documentation.

## ✅ Architecture & Features Checklist

| # | Best Practice | Implementation |
|---|---|---|
| 🧱 1 | Modular Architecture | Full `/src` folder structure with separated concerns |
| 🔐 2 | Security | Helmet, rate limiting, input sanitization (Joi), CORS, HPP |
| 🧰 3 | Middleware Mastery | Auth, logging, error handling, validation, rate limiting |
| 🧪 4 | Testing | Jest + Supertest integration tests (auth + CRUD) |
| 🚀 5 | Performance | Compression, async/await, DB connection pooling, indexes |
| 🧵 6 | Database (ORM) | Sequelize ORM with migrations, seeders, proper indexes |
| 📈 7 | Logging & Monitoring | Winston structured logging + Morgan HTTP logger |
| ☁️ 8 | Docker & DevOps | Dockerfile (multi-stage) + docker-compose with health checks |
| 🌐 9 | API Documentation | Swagger/OpenAPI auto-generated docs |
| 👥 10 | Auth & RBAC | JWT + Refresh Tokens + Role-Based Access Control |

---

## 🏗️ Project Structure

```text
/src
  /config           # Environment, DB, Swagger config
  /controllers      # Thin request/response handlers
  /routes           # Express route definitions + Swagger docs
  /models           # Sequelize models + associations
  /middlewares      # Auth, error handling, rate limiting, validation, logging
  /services         # Business logic (thin controllers pattern)
  /utils            # Logger, ApiError, catchAsync, pagination
  /validators       # Joi input validation schemas
  /migrations       # Sequelize database migrations
  /seeders          # Initial seed data
  /tests            # Jest + Supertest integration tests
```

---

## 🚀 Quick Start

### Using Docker (recommended):
```bash
docker compose up -d        # Starts PostgreSQL + API
```

### Local development:
```bash
# 1. Start PostgreSQL (Docker or local)
docker compose up db -d

# 2. Install deps
npm install

# 3. Run migrations + seeds
npm run db:migrate
npm run db:seed

# 4. Start dev server
npm run dev
```

---

## 🔗 Core Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `GET`  | `/api/v1/health` | ❌ | — | Health check |
| `POST` | `/api/v1/auth/register` | ❌ | — | Register user |
| `POST` | `/api/v1/auth/login` | ❌ | — | Login |
| `POST` | `/api/v1/auth/refresh-token` | ❌ | — | Refresh JWT |
| `POST` | `/api/v1/auth/logout` | ✅ | any | Logout |
| `GET`  | `/api/v1/auth/profile` | ✅ | any | Get profile |

---

## 🔑 Seeded Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@restaurant.com` | `password123` |
| Owner | `owner@restaurant.com` | `password123` |
| User | `user@restaurant.com` | `password123` |

---

## 📖 Interactive API Docs

> **Swagger UI**: [http://localhost:4000/api-docs](http://localhost:4000/api-docs)

---

## 🧪 Running Tests

```bash
npm test                  # Run all tests
npm run test:coverage     # With coverage report
npm run test:watch        # Watch mode
```
