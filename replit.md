# Lovable++ AI - Multi-Model AI Chat Platform

## Overview

Lovable++ AI is a complete full-stack web application that enables users to chat with multiple free AI models through OpenRouter API integration. The platform features secure admin API key management with AES-256-CBC encryption, real-time streaming responses, and comprehensive chat history management. Users can interact with specialized AI models for different tasks (reasoning, coding, tutoring, creative writing, research) while administrators manage API keys through a secure dashboard.

**Current Status:** ✅ Fully Functional - Ready for testing and deployment

**Recent Changes (Nov 9, 2025):**
- Fixed critical admin access bug: Firebase admin custom claims now properly sync to storage
- Implemented complete frontend-backend integration for all features
- Added comprehensive README with setup instructions
- All core features working: authentication, chat, streaming, admin dashboard, API key management

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**
- React 18 with TypeScript for type-safe component development
- Wouter for lightweight client-side routing (chat interface at `/`, admin dashboard at `/admin`)
- Vite as the build tool and dev server with HMR support

**UI Component System**
- Shadcn UI component library built on Radix UI primitives
- TailwindCSS for utility-first styling with custom design tokens
- Design system emphasizes information density inspired by modern AI interfaces (ChatGPT, Linear, Cursor)
- Typography: Inter (primary), JetBrains Mono (code blocks)
- Spacing primitives: 2, 4, 8, 12, 16 unit system
- Three-column layout for chat: left sidebar (chat history), center content (messages), optional right panel (model info)

**State Management**
- TanStack Query (React Query) for server state management and caching
- Local React state for UI interactions (sidebar open/closed, streaming state)
- Custom AuthContext for Firebase authentication state
- No global state library - component composition and prop drilling for simplicity

**Real-time Features**
- Streaming chat responses using async generators and fetch streams
- Message streaming with visual typing indicators
- Optimistic UI updates for chat creation and message sending

### Backend Architecture

**Server Framework**
- Express.js on Node.js with TypeScript
- Custom middleware for request logging and error handling
- Rate limiting on chat endpoints (30 requests/minute) to prevent abuse

**Authentication & Authorization**
- Firebase Admin SDK for server-side token verification
- Custom middleware (`verifyAuth`, `verifyAdmin`) for protected routes
- Role-based access control via Firebase custom claims (`isAdmin` flag)
- Token-based API authentication (Bearer tokens in Authorization header)

**Data Storage Strategy**
- In-memory storage implementation (`MemStorage`) as primary data layer
- Drizzle ORM schema definitions for PostgreSQL compatibility
- Database agnostic interface (`IStorage`) allows switching between memory and PostgreSQL
- Four main entities: Users, Chats, Messages, ApiKeys

**API Key Security**
- AES-256-CBC encryption for all stored API keys
- Encryption/decryption only happens server-side - keys never exposed to frontend
- Environment variable (`ADMIN_SECRET_KEY`) as encryption passkey
- Keys are decrypted only when needed for OpenRouter API calls

**AI Model Integration**
- OpenRouter API as proxy to multiple free AI models
- Five specialized models with distinct use cases:
  - DeepSeek R1 Distill (reasoning/general chat)
  - Qwen Coder (code generation)
  - Llama Maverick (tutoring)
  - Nous Hermes (creative writing)
  - Qwen3 Research (research/summarization)
- Server-side streaming implementation to relay responses from OpenRouter to client
- Model selection handled client-side, API key selection server-side based on model and status

### API Design

**Authentication Endpoints**
- `POST /api/auth/verify` - Verify Firebase token and sync user to database
- `GET /api/auth/user` - Get current authenticated user

**Chat Endpoints**
- `GET /api/chats` - Fetch all chats for authenticated user
- `POST /api/chats` - Create new chat
- `PATCH /api/chats/:id` - Update chat (rename, pin/unpin)
- `DELETE /api/chats/:id` - Delete chat and all messages
- `GET /api/chats/:id/messages` - Fetch messages for specific chat
- `POST /api/chats/:id/stream` - Stream AI response (rate limited)
- `GET /api/chats/:id/export` - Export chat as text file

**Admin Endpoints (Protected)**
- `GET /api/admin/keys` - List all API keys
- `POST /api/admin/keys` - Add new encrypted API key
- `PATCH /api/admin/keys/:id` - Update key status or metadata
- `DELETE /api/admin/keys/:id` - Delete API key
- `GET /api/admin/analytics` - Fetch usage analytics

### Security Architecture

**Encryption Implementation**
- AES-256-CBC cipher for API key encryption
- Random IV (Initialization Vector) generated per encryption operation
- Encrypted format: `{iv_hex}:{encrypted_hex}`
- Scrypt key derivation from `ADMIN_SECRET_KEY` environment variable

**Authentication Flow**
1. User signs in with Google via Firebase Auth (client-side)
2. Client receives Firebase ID token
3. Client sends token in Authorization header for all API requests
4. Server verifies token using Firebase Admin SDK
5. Server extracts user info and checks admin status from custom claims
6. User record created/updated in database on first auth

**Authorization Model**
- Public routes: Login page only
- Authenticated routes: Chat interface, user-specific data
- Admin-only routes: Admin dashboard, API key management, analytics
- Admin status determined by Firebase custom claims set externally

## External Dependencies

### Authentication & User Management
- **Firebase Authentication** - Google OAuth sign-in flow
- **Firebase Admin SDK** - Server-side token verification and user management
- Environment variables required:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_APP_ID`
  - `FIREBASE_CLIENT_EMAIL`
  - `FIREBASE_PRIVATE_KEY`

### AI Model Provider
- **OpenRouter API** - Proxy service for accessing multiple free AI models
- API keys stored encrypted in database
- Models prefixed with `openai/` in API calls
- Custom HTTP headers:
  - `Authorization: Bearer {decrypted_key}`
  - `HTTP-Referer` for attribution
  - `X-Title` for app identification

### Database
- **PostgreSQL** (via Neon serverless driver) - Primary database option
- Drizzle ORM for schema management and migrations
- Connection via `DATABASE_URL` environment variable
- Current implementation uses in-memory storage but schema is production-ready

### Development & Build Tools
- **Vite** - Frontend build tool and dev server
- **Drizzle Kit** - Database migrations (`npm run db:push`)
- **TSX** - TypeScript execution for development
- **esbuild** - Backend bundling for production

### Third-party UI Libraries
- **Radix UI** - Headless UI components (20+ primitives)
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Animation library (implied by design guidelines)
- **Lucide React** - Icon library
- **React Icons** - Additional icons (Google logo)

### Environment Configuration
Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `ADMIN_SECRET_KEY` - Encryption key for API keys
- `VITE_FIREBASE_*` - Firebase client configuration
- `FIREBASE_*` - Firebase Admin SDK credentials
- `NODE_ENV` - Environment mode (development/production)
- `REPLIT_DOMAINS` - Domain for OpenRouter HTTP-Referer header