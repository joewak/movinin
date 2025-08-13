# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Movin' In is a comprehensive Rental Property Management Platform with multiple components:

- **Backend** (`/backend`): Node.js/Express API server with MongoDB, TypeScript
- **Frontend** (`/frontend`): React customer-facing website with Vite
- **Admin** (`/admin`): React admin panel for property/booking management
- **Mobile** (`/mobile`): React Native mobile app using Expo

## Architecture

The project follows a microservices architecture with separate apps sharing common packages:

- **Shared Packages** (`/packages`): Common utilities like currency-converter and movinin-helper
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with HTTP-only cookies for web, headers for mobile
- **Payment Processing**: Stripe and PayPal integration
- **File Storage**: CDN folders for user avatars, property images, location images
- **Deployment**: Docker support with nginx for production

## Development Commands

### Root Level
```bash
# Lint all projects
npm run lint

# Pre-commit checks
npm run pre-commit
```

### Backend (`/backend`)
```bash
# Development server with auto-reload
npm run dev

# Development with database setup
npm run dev:setup

# Build TypeScript and Babel transpilation
npm run build

# Production start (builds first)
npm start

# Production start with setup
npm start:setup

# Database setup only
npm setup

# Database reset
npm reset

# Run tests with coverage
npm test

# Lint
npm lint
```

### Frontend (`/frontend`)
```bash
# Development server
npm run dev

# Production build
npm run build

# TypeScript compilation only
npm run ts:build

# Docker development (skips package installs)
npm run dev:docker

# Lint
npm run lint

# Style lint CSS files
npm run stylelint
```

### Admin (`/admin`)
```bash
# Same commands as frontend
npm run dev
npm run build
npm run lint
npm run stylelint
```

### Mobile (`/mobile`)
```bash
# Start Expo development server
npm start

# Start with cache clear
npm run start:clean

# Run on Android
npm run android

# Run on iOS
npm run ios

# Build for production
npm run build:android
npm run build:ios

# TypeScript check
npm run ts:check
```

## Environment Configuration

Each component uses environment variables prefixed with `MI_`:

- **Backend**: See `/backend/src/config/env.config.ts` for all available variables
- **Key variables**: `MI_DB_URI`, `MI_JWT_SECRET`, `MI_SMTP_*`, `MI_STRIPE_SECRET_KEY`, etc.
- **Docker**: Uses `.env.docker` files for container deployment

## Database Architecture

**MongoDB Collections:**
- `users` - Customer and agency user accounts
- `bookings` - Property rental bookings with payment info
- `properties` - Rental property listings with details
- `locations` - Hierarchical location data (countries, cities, etc.)
- `notifications` - User notification system
- `tokens` - Validation and password reset tokens

**Key Models:**
- User types: Customer, Agency, Admin
- Booking statuses: Pending, Paid, Confirmed, Cancelled
- Property types: Apartment, House, Studio, etc.
- Rental terms: Weekly, Monthly, Yearly

## File Structure Patterns

**API Routes:** `/backend/src/routes/{entity}Routes.ts`
**Controllers:** `/backend/src/controllers/{entity}Controller.ts`
**Models:** `/backend/src/models/{Entity}.ts`
**Services:** `/{frontend|admin}/src/services/{Entity}Service.ts`
**Components:** `/{frontend|admin}/src/components/{ComponentName}.tsx`
**Pages:** `/{frontend|admin}/src/pages/{PageName}.tsx`

## Testing

- **Backend**: Jest with supertest for API testing
- **Coverage**: Run `npm test` in backend for coverage reports
- **Test files**: Located in `/backend/__tests__/`
- **Test database**: Uses separate test database automatically

## Docker Development

```bash
# Start all services
docker-compose up

# Development mode
docker-compose -f docker-compose.dev.yml up

# Services exposed:
# - mongo: 27018
# - mongo-express: 8084
# - backend: 4004
# - admin: 3003
# - frontend: 8081 (HTTP), 8443 (HTTPS)
```

## Payment Integration

**Stripe:** 
- Checkout sessions for secure payments
- Customer management integration
- Webhook handling for payment events

**PayPal:**
- Alternative payment method
- Sandbox and production modes
- Order creation and capture flow

## Key Features

- **Multi-agency support** with isolated data
- **Property scheduler** with availability management
- **Notification system** with email and push notifications
- **Hierarchical locations** with map integration
- **Security measures** against XSS, CSRF, MITM attacks
- **Internationalization** (English, French)
- **Mobile-first responsive design**

## Development Notes

- **TypeScript strict mode** enabled across all projects
- **ESLint** configuration with React and TypeScript rules
- **Shared dependencies** require building packages before apps
- **Hot reload** available in development mode for all components
- **Monorepo structure** with workspace-style package management