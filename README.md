# DJs Hub Backend

A Node.js backend application with TypeScript, Express, and PostgreSQL (using Prisma) for the DJs Hub platform.

## Features

- User authentication (signup, login, token refresh)
- Role-based access control (DJ, Organizer)
- PostgreSQL database with Prisma ORM
- JWT authentication
- Secure error handling

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

## Installation

1. Clone the repository

```bash
git clone <repository-url>
cd djs-hub-1
```

2. Install dependencies

```bash
npm install
# or
yarn install
```

3. Set up environment variables

```bash
cp .env.example .env
# Edit .env file with your database credentials and JWT secrets
```

4. Set up the database

```bash
npm run migrate
# or
yarn migrate
```

## Running the Application

### Development mode

```bash
npm run dev
# or
yarn dev
```

### Production mode

```bash
npm run build
npm start
# or
yarn build
yarn start
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/me` - Get current user (protected)

## Project Structure

```
├── prisma/              # Prisma schema and migrations
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middlewares/     # Custom middlewares
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── index.ts         # Application entry point
├── .env                 # Environment variables
├── .env.example         # Example environment variables
├── package.json         # Project dependencies
└── tsconfig.json        # TypeScript configuration
```

## License

ISC