# Crypto Autarky Store

## Overview

A 100% self-hosted online store for selling goods with cryptocurrency payments (BTC, ETH, USDT). The application emphasizes privacy and data sovereignty - all customer data stays on your server with no third-party payment processors. Features include manual transaction verification, Telegram bot alerts for orders, admin panel with product/order management, and a Telegram-inspired UI design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for local state (cart, theme)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Telegram-inspired theme (blue accent #0088cc)
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful JSON API under `/api/*` prefix
- **Authentication**: JWT-based admin authentication with bcrypt password hashing
- **Build**: esbuild for production bundling

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` defines all database tables
- **Current Storage**: In-memory storage implementation (`MemStorage` class) - designed to swap to PostgreSQL
- **Tables**: Products, Orders, Wallets (crypto addresses), Pages (static content), Design (site customization)

### Key Design Decisions

1. **Monorepo Structure**: Client (`client/`), server (`server/`), and shared code (`shared/`) in one repository. Path aliases (`@/`, `@shared/`) enable clean imports.

2. **No Third-Party Payment Processors**: Customers pay directly to store wallets. Transaction hashes are manually verified by admin. This eliminates KYC requirements and payment processor dependencies.

3. **Telegram-Style Design**: Explicitly follows Telegram's design language with clean blue-accented interface, card-based layouts, and system font stack.

4. **Privacy-First Order Status**: Public order status page shows only order ID, status, and total - no customer data exposed.

5. **Optional Telegram Notifications**: Admin receives order alerts via Telegram bot (configured via environment variables).

## External Dependencies

### APIs
- **CoinGecko API**: Fetches live crypto rates (BTC, ETH, USDT to EUR). Fallback rates provided if unavailable.
- **Telegram Bot API**: Optional order notifications sent to admin chat.

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable. Drizzle Kit handles migrations.

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` or `SESSION_SECRET` - JWT signing key
- `ADMIN_PASSWORD_HASH` - Bcrypt hash for admin login
- `TELEGRAM_BOT_TOKEN` - Optional Telegram bot token
- `TELEGRAM_ADMIN_CHAT_ID` - Optional Telegram chat ID for notifications

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit` - Database ORM and migrations
- `@tanstack/react-query` - Server state management
- `jsonwebtoken` / `bcrypt` - Authentication
- `express` - HTTP server
- Full shadcn/ui component set via Radix UI primitives