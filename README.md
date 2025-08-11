# Slack Connect

A full-stack TypeScript application for seamless Slack workspace integration, enabling immediate and scheduled message delivery with robust OAuth 2.0 authentication.

## Features

- **OAuth 2.0 Authentication**: Secure Slack workspace integration with token management
- **Real-time Messaging**: Send immediate messages to Slack channels
- **Message Scheduling**: Schedule messages for future delivery with persistent storage
- **Channel Management**: Dynamic channel listing and selection
- **Token Refresh**: Automatic token validation and refresh mechanism
- **Responsive Design**: Mobile-first approach with Material-UI components
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **RESTful API**: Clean, documented API endpoints with proper error handling

## Technology Stack

### Frontend
- **React 19** with TypeScript
- **Material-UI (MUI)** for component library
- **React Router** for client-side routing
- **Axios** for HTTP requests
- **Emotion** for styled components

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **SQLite** with better-sqlite3 for data persistence
- **Slack Web API** for Slack integration
- **CORS** and security middleware

### Development Tools
- **ESLint** and **TypeScript compiler** for code quality
- **Ngrok** for local development tunneling
- **npm scripts** for automation

## Prerequisites

- **Node.js** (v16.0.0 or higher)
- **npm** (v7.0.0 or higher)
- **Slack workspace** with admin privileges
- **Git** for version control

## Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/Roy-Soumik/slack-connect.git
cd slack-connect
```

### 2. Slack App Configuration

1. Navigate to [Slack API Apps](https://api.slack.com/apps)
2. Click **"Create New App"** → **"From scratch"**
3. Configure the following OAuth scopes:
   ```
   channels:read    - List public channels
   chat:write       - Send messages
   chat:write.public - Send messages to channels the app isn't in
   users:read       - Access user information
   groups:read      - List private channels
   ```
4. Set **OAuth Redirect URL**: `https://your-ngrok-url.ngrok-free.app/auth/slack/callback`

### 3. Environment Configuration

**Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:
```env
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret
SLACK_REDIRECT_URI=https://your-ngrok-url.ngrok-free.app/auth/slack/callback
FRONTEND_URL=http://localhost:3000
DATABASE_PATH=./database.sqlite
PORT=3001
NODE_ENV=development
```

**Frontend Setup:**
```bash
cd frontend
npm install
cp .env.example .env
```

Configure `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:3001
PORT=3000
```

### 4. Development Server Setup

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Terminal 3 - Ngrok (for Slack callbacks):**
```bash
npx ngrok http 3001
```

## Project Architecture

```
slack-connect/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── services/       # Business logic layer
│   │   ├── utils/          # Utility functions
│   │   ├── types/          # TypeScript type definitions
│   │   └── app.ts          # Express application setup
│   ├── database.sqlite     # SQLite database (auto-generated)
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Helper functions
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
└── README.md
```

## API Endpoints

### Authentication
- `GET /auth/initiate` - Initialize Slack OAuth flow
- `GET /auth/slack/callback` - Handle Slack OAuth callback
- `POST /auth/refresh` - Refresh access token

### Messaging
- `GET /api/channels` - Fetch user's Slack channels
- `POST /api/send-message` - Send immediate message
- `POST /api/schedule-message` - Schedule future message
- `GET /api/scheduled-messages` - List scheduled messages

### Health Check
- `GET /test` - API health check endpoint

## Testing & Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Code Quality
```bash
# TypeScript compilation check
npm run type-check

# Linting
npm run lint

# Build production assets
npm run build
```

## Deployment Considerations

### Environment Variables
- Ensure all production environment variables are configured
- Use secure secret management for production credentials
- Configure proper CORS origins for production domains

### Database
- SQLite suitable for development; consider PostgreSQL for production
- Implement proper database migration strategy
- Add database backup and recovery procedures

### Security
- Implement rate limiting for API endpoints
- Add request validation and sanitization
- Configure proper HTTPS in production
- Implement proper error logging without sensitive data exposure

## License

MIT License - see [LICENSE](LICENSE) file for details.
