# FlowMood

Node-based creative AI webapp for generating images, videos, and audio using various AI APIs.

## Features

- **Visual Node Editor** - Drag and drop nodes to create AI workflows
- **Multi-API Support** - OpenAI (DALL-E, TTS), Google Gemini (Imagen, Video)
- **Node Types**:
  - **Input**: Text, Number, Image Upload
  - **Image**: Generate, Edit, Combine, Upscale
  - **Video**: Image to Video, Frame Interpolation
  - **Audio**: Text to Speech
  - **Output**: Preview, Download
- **Workflow Management** - Save, load, and share workflows
- **Multi-user** - Authentication with JWT, encrypted API key storage

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Node Editor**: React Flow
- **State**: Zustand
- **Backend**: Express + TypeScript
- **Database**: SQLite + Prisma
- **Auth**: JWT + bcrypt
- **Encryption**: AES-256 for API keys

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
cd flowmood

# Install dependencies
npm install

# Setup environment
cp server/.env.example server/.env

# Setup database
cd server
npx prisma generate
npx prisma db push
cd ..

# Start development server
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### First Steps

1. Register a new account
2. Go to Settings and add your API keys:
   - OpenAI API key for DALL-E and TTS
   - Google Gemini API key for Imagen
3. Create a new workflow
4. Drag nodes from the left panel to the canvas
5. Connect nodes by dragging from output handles to input handles
6. Click "Run" to execute the workflow

## Project Structure

```
flowmood/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── stores/      # Zustand stores
│   │   └── services/    # API services
│   └── ...
├── server/              # Express backend
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── middleware/  # Express middleware
│   └── prisma/          # Database schema
└── shared/              # Shared types
```

## API Keys

FlowMood supports the following AI providers:

| Provider | Features | Get API Key |
|----------|----------|-------------|
| OpenAI | DALL-E 3, TTS, GPT-4 Vision | [platform.openai.com](https://platform.openai.com) |
| Google Gemini | Imagen, Video Generation | [ai.google.dev](https://ai.google.dev) |
| Replicate | Stable Diffusion, etc. | [replicate.com](https://replicate.com) |
| ElevenLabs | Advanced TTS | [elevenlabs.io](https://elevenlabs.io) |

## Scripts

```bash
# Development
npm run dev          # Start both client and server
npm run dev:client   # Start client only
npm run dev:server   # Start server only

# Database
npm run db:migrate   # Run migrations
npm run db:studio    # Open Prisma Studio

# Build
npm run build        # Build for production
```

## License

MIT
