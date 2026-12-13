# Social App

A TypeScript/Node.js backend for a social networking application. The project provides REST APIs for authentication, user profiles, posts, and comments, with supporting infrastructure for real-time communication, caching, cloud storage, and email delivery.

## Overview

Social App is built with Express 5 and MongoDB/Mongoose, using a modular, layered architecture (routes, controllers, services, repositories) and dependency injection via `tsyringe`. It is designed as a foundation for a full social platform, with additional components (chat, GraphQL, notifications) in various stages of development.

## Features

- **Authentication**
  - User registration and login
  - Email OTP flow (send OTP, verify account, reset password)
  - Google sign-in
  - Two-factor authentication (2FA) enable/confirm and 2FA login confirmation
  - JWT-based protected routes
  - Request rate limiting on auth endpoints
- **User management**
  - Get/update current user profile
  - View public user profiles
  - Follow/unfollow users
  - User search and suggestions
  - Privacy settings update
  - Profile picture upload/delete (Multer + S3-compatible storage)
- **Posts**
  - Create, list, retrieve, update, and delete posts
  - Protected post endpoints (authenticated access)
- **Comments**
  - Create and list comments for a post
  - Retrieve, update, and delete comments
- **Platform/infrastructure**
  - Health check endpoint
  - MongoDB connection with graceful shutdown handling
  - Redis integration for caching/supporting services
  - AWS S3-compatible object storage integration
  - Email providers (Mailjet/Nodemailer/Firebase-related integration)
  - Socket.IO server initialization for real-time features
  - Zod-based request/environment validation
  - Centralized error handling

## Tech Stack

- **Runtime:** Node.js, TypeScript (ESM)
- **Web framework:** Express 5
- **Database:** MongoDB + Mongoose
- **Auth/Security:** JWT, bcrypt, Google Auth Library, rate limiting
- **Validation:** Zod
- **DI:** tsyringe + reflect-metadata
- **Real-time:** Socket.IO
- **Cache:** Redis (`ioredis`)
- **Storage:** AWS S3 SDK (S3-compatible)
- **Email:** Mailjet, Nodemailer
- **Uploads:** Multer
- **API styles present:** REST (primary), GraphQL modules (in progress)

## Project Structure

```text
src/
  app.ts                 # Express app setup
  server.ts              # HTTP server bootstrap, DB connect, Socket.IO init
  route.ts               # API route mounting
  app/
    auth/                # Auth routes, controller, service, repository, DTOs
    user/                # User profile/social features
    post/                # Post CRUD
    comment/             # Comment CRUD
    chat/                # Chat models/routes (in progress)
    health/              # Health endpoint
    graphql/             # GraphQL modules (in progress)
  lib/
    auth/                # Guards and rate limiting
    config/              # Environment validation/config
    db/                  # DB connection and base repository
    DI/                  # Dependency injection container/tokens
    cache/               # Cache utilities
    error/               # Error handling
    media/               # Multer upload config
    socket-io/           # Socket.IO initialization
    validation/          # Request validation helpers
  pkg/
    cache/               # Redis cache implementation
    cloud/               # S3 cloud storage implementation
    email/               # Email provider implementations
    logger/              # Logger utility
docs/
  requirements.md        # Product/phase planning notes
  db-design.md           # Database design notes
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- MongoDB instance
- Redis instance
- S3-compatible storage credentials (for profile picture uploads)
- Mailjet credentials (for email/OTP flows)
- Google OAuth client ID (for Google login)

### Installation

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root. The application validates required environment variables on startup.

```env
# Server
PORT=3000

# Database
DATABASE_URL=mongodb://localhost:27017/social-app

# Auth
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# Mailjet
MAILJET_API_KEY=your_mailjet_api_key
MAILJET_SECRET_KEY=your_mailjet_secret_key
MAIL_FROM=you@example.com

# S3 / Object Storage
S3_REGION=your_region
S3_BUCKET_NAME=your_bucket_name
S3_ACCESS_KEY=your_access_key
S3_SECRET_KEY=your_secret_key
S3_ENDPOINT=https://your-s3-endpoint
```

> **Note:** `PORT` is defined in environment validation, but the current server bootstrap listens on port `3000` in `src/server.ts`.

### Run the Project

Development mode (watch):

```bash
npm run dev
```

Build:

```bash
npm run build
```

Run production build:

```bash
npm start
```

Type check:

```bash
npm run typecheck
```

## API Overview

Base URL: `http://localhost:3000/api`

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health check |

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Login with credentials |
| POST | `/auth/send-otp` | No | Send OTP |
| POST | `/auth/reset-password` | No | Reset password using OTP flow |
| PATCH | `/auth/verify-account` | No | Verify account |
| POST | `/auth/login-with-google` | No | Login with Google |
| POST | `/auth/2fa/enable` | Yes | Request 2FA enablement |
| POST | `/auth/2fa/enable/confirm` | Yes | Confirm 2FA enablement |
| POST | `/auth/login/2fa/confirm` | No | Confirm 2FA login |

### Users

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| GET | `/user/me` | Yes | Get current user profile |
| GET | `/user/:userId` | No | Get a user profile |
| PATCH | `/user/me` | Yes | Update current user profile |
| POST | `/user/:userId/follow` | Yes | Follow a user |
| DELETE | `/user/:userId/follow` | Yes | Unfollow a user |
| GET | `/user/search` | No | Search users |
| GET | `/user/suggestions` | Yes | Get suggested users |
| PATCH | `/user/me/privacy` | Yes | Update privacy settings |
| POST | `/user/upload-profile-picture` | Yes | Upload profile picture (`pp` form field) |
| DELETE | `/user/delete-profile-picture` | Yes | Delete profile picture |

### Posts

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| POST | `/post` | Yes | Create a post |
| GET | `/post` | Yes | List posts |
| GET | `/post/:postId` | Yes | Get a post by ID |
| PATCH | `/post/:postId` | Yes | Update a post |
| DELETE | `/post/:postId` | Yes | Delete a post |

### Comments

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| POST | `/comment/posts/:postId/comments` | Yes | Create a comment on a post |
| GET | `/comment/posts/:postId/comments` | Yes | List comments for a post |
| GET | `/comment/comments/:commentId` | Yes | Get a comment by ID |
| PATCH | `/comment/comments/:commentId` | Yes | Update a comment |
| DELETE | `/comment/comments/:commentId` | Yes | Delete a comment |

> **Note:** Comment endpoints are mounted under `/api/comment`, so the full paths include the `/comment` prefix as shown above.

## Real-Time (Socket.IO)

The server initializes a Socket.IO instance and expects a JWT token in the socket handshake auth payload (`token`). The current socket implementation includes connection authentication and basic connection/disconnect logging; feature-level real-time events can be expanded on top of this foundation.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server with watch mode (`tsx`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server (`dist/server.js`) |
| `npm run typecheck` | Run TypeScript type checking without emitting files |

## Development Notes

- The codebase uses **dependency injection** (`tsyringe`) and a repository/service/controller structure.
- Request bodies and environment variables are validated with **Zod**.
- The project includes planning/design docs in `docs/` (`requirements.md`, `db-design.md`) that outline upcoming phases (e.g., reactions, friend requests, chat/messages, notifications, GraphQL, Docker).

## Roadmap (from project docs)

- Reactions (posts/comments)
- Friend requests and blocking
- Chat/messages over WebSocket
- Notifications
- GraphQL API expansion
- Dockerization

## License

No license file is currently included in this repository.
