# Lovable++ AI

A full-stack AI platform that allows users to chat with multiple free AI models via OpenRouter API keys. Features secure admin API key management with AES-256-CBC encryption, real-time streaming responses, and Firebase Authentication.

## Features

### 🤖 Multi-Model AI Chat
- Chat with 5+ AI models including:
  - **DeepSeek R1 Distill** - Reasoning & General Chat
  - **Qwen Coder** - Code Generation & Debugging
  - **Llama Maverick** - Study & Tutoring
  - **Nous Hermes** - Creative Writing
  - **Qwen3 Research** - Research & Summarization
- Real-time streaming responses
- Full chat history management
- Pin important chats
- Export chats to .txt files
- Rename and organize conversations

### 🔐 Secure Admin Dashboard
- AES-256-CBC encrypted API key storage
- Add, enable/disable, and manage OpenRouter API keys
- Usage analytics and request tracking
- Server-side only decryption (keys never exposed to frontend)
- Role-based access control via Firebase Admin SDK

### 🔒 Authentication & Security
- Firebase Authentication with Google sign-in
- Admin role management via Firebase custom claims
- Token-based API authentication
- Rate limiting on chat endpoints (30 requests/minute)
- Encrypted API keys stored securely

## Tech Stack

**Frontend:**
- React + TypeScript
- TailwindCSS + Shadcn UI
- React Query (TanStack Query)
- Firebase SDK
- Wouter (routing)
- Framer Motion

**Backend:**
- Node.js + Express
- Firebase Admin SDK
- AES-256-CBC encryption (crypto)
- OpenRouter API integration
- Express rate limiting

**Database:**
- In-memory storage (MemStorage)
- Can be easily swapped for PostgreSQL/Firebase Firestore

## Environment Variables

### Required for Frontend (Replit Secrets)
```
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_FIREBASE_API_KEY=your-firebase-api-key
```

### Required for Backend (Replit Secrets)
```
ADMIN_SECRET_KEY=your-secure-random-key
FIREBASE_PRIVATE_KEY=your-firebase-admin-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-admin-client-email
```

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new Firebase project
3. Add a Web app in Project Settings
4. Enable Google sign-in in Authentication > Sign-in method
5. Add your Repl's Dev URL to "Authorized domains" in Authentication > Settings
6. Note down the Firebase config values (projectId, appId, apiKey)

### 2. Firebase Admin SDK

1. In Firebase Console, go to Project Settings > Service Accounts
2. Click "Generate new private key" and download the JSON file
3. Extract `private_key` and `client_email` from the JSON
4. Add these to Replit Secrets

### 3. Admin Secret Key

Generate a secure random key for encryption:
```bash
openssl rand -base64 32
```
Add this to Replit Secrets as `ADMIN_SECRET_KEY`

### 4. Grant Admin Access

To make a user an admin:

1. Sign in with Google at least once
2. Go to Firebase Console > Authentication > Users
3. Find your user and copy the UID
4. In Firebase Console > Authentication > Settings > Users
5. Run this in your Node.js environment:

```javascript
const admin = require('firebase-admin');

admin.auth().setCustomUserClaims('USER_UID_HERE', { admin: true })
  .then(() => console.log('Admin claim set successfully'));
```

Alternatively, use the Firebase CLI:
```bash
firebase auth:set-custom-user-claims USER_UID_HERE '{"admin":true}'
```

### 5. Add OpenRouter API Keys

1. Sign up at [OpenRouter](https://openrouter.ai/)
2. Generate an API key
3. Sign in to Lovable++ AI as an admin
4. Navigate to `/admin`
5. Click "Add API Key" and enter:
   - Key Name (e.g., "Production Key")
   - Select the AI model
   - Paste your OpenRouter API key
   - Click "Add Key"

Keys are automatically encrypted with AES-256-CBC before storage.

## Usage

### Starting the Application

The app runs on port 5000. The Replit workflow `Start application` runs:
```bash
npm run dev
```

This starts both the Express backend and Vite frontend.

### Chat Interface

1. Sign in with Google
2. Select an AI model from the dropdown
3. Start chatting or create a new chat
4. Manage chats from the sidebar:
   - Pin important conversations
   - Rename chats
   - Export to .txt
   - Delete old chats

### Admin Dashboard

Access at `/admin` (admin role required):

- **API Keys Tab**: Manage encrypted OpenRouter API keys
  - Add new keys
  - Enable/disable keys
  - View usage statistics
  - Delete keys
  
- **Analytics Tab**: View usage metrics
  - Requests per model
  - Security information
  - Encryption details

## API Routes

### Authentication
- `POST /api/auth/verify` - Verify Firebase token and sync user
- `GET /api/auth/user` - Get current user info

### Chats
- `GET /api/chats` - Get user's chats
- `POST /api/chats` - Create new chat
- `PATCH /api/chats/:id` - Update chat (rename, pin/unpin)
- `DELETE /api/chats/:id` - Delete chat
- `GET /api/chats/:id/messages` - Get chat messages
- `POST /api/chats/:id/messages` - Send message (streaming response)

### Admin (requires admin role)
- `GET /api/admin/keys` - List API keys
- `POST /api/admin/keys` - Add encrypted API key
- `PATCH /api/admin/keys/:id` - Update API key
- `DELETE /api/admin/keys/:id` - Delete API key
- `GET /api/admin/analytics` - Get usage analytics

## Security Features

### API Key Encryption
- All OpenRouter API keys are encrypted using AES-256-CBC
- Encryption key derived from `ADMIN_SECRET_KEY` using scrypt
- Keys only decrypted server-side when making API requests
- Frontend never receives unencrypted keys

### Authentication
- Firebase Authentication for user management
- Firebase Admin SDK for server-side token verification
- Admin role enforcement via custom claims
- Bearer token authentication on all protected routes

### Rate Limiting
- Chat endpoints limited to 30 requests per minute
- Prevents API abuse and excessive costs

## Deployment

The app is designed to run on Replit. To deploy:

1. Ensure all environment variables are set in Replit Secrets
2. The app auto-deploys when you run the workflow
3. Access via your Repl's URL

For production deployment, consider:
- Switching to PostgreSQL or Firestore for persistence
- Setting up proper CORS policies
- Implementing more granular rate limiting
- Adding monitoring and logging
- Using a CDN for static assets

## Architecture

```
client/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components (Chat, Admin, Login)
│   ├── lib/           # Utilities (auth, API client, Firebase)
│   └── App.tsx        # Root component with routing

server/
├── middleware/        # Auth verification middleware
├── utils/            # Encryption, OpenRouter integration
├── routes.ts         # API route definitions
└── storage.ts        # In-memory storage implementation

shared/
└── schema.ts         # Shared TypeScript types
```

## Future Enhancements

- [ ] Database persistence (PostgreSQL/Firestore)
- [ ] PDF export for chats
- [ ] Auto-tagging with AI
- [ ] Chat memory summaries
- [ ] Community Hub for sharing projects
- [ ] Code Playground
- [ ] Project Generator
- [ ] Custom domain binding
- [ ] Automatic API key rotation
- [ ] Advanced analytics with latency tracking

## License

MIT
