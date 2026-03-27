# IntelliStudy

IntelliStudy is a React + Vite learning assistant with multiple AI tools:

- Tutor explanations
- Quiz generation
- Study planner
- Doubt solver
- Flashcards
- Code review lab

The app uses a local Express API server as a proxy to Gemini.  
Client requests are sent to `/api/*`, and Vite proxies them to the backend server.

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Express, TypeScript (`tsx`), `@google/genai`
- UI libraries: `lucide-react`, `motion`, `react-markdown`, Monaco Editor

## Project Structure

- `src/App.tsx` - Main UI and tab workflows
- `src/services/gemini.ts` - Frontend API client layer
- `src/services/apiKey.ts` - Single-key local storage helpers
- `server/index.ts` - Express API endpoints and Gemini calls
- `vite.config.ts` - Vite config and `/api` proxy

## Prerequisites

- Node.js 18+ (Node.js 20 recommended)
- npm

## Installation

```bash
npm install
```

## Environment Setup

Create `.env.local` from `.env.example`.

Only `PORT` is required for local backend binding:

```env
PORT="8787"
```

`GEMINI_API_KEY` in `.env.local` is optional in the current flow because requests use the key configured from the app's **API Key** tab.

## Run Locally

```bash
npm run dev
```

This starts:

- frontend (Vite) on `http://localhost:3000` (or next available port)
- backend API on `http://localhost:8787` (or `PORT`)

## API Key Tab (Required for Requests)

Before using Tutor/Quiz/Planner/etc, configure API access in the app:

1. Open the **API Key** tab.
2. Login with:
   - username: `nimda`
   - password: `admin`
3. Paste your Gemini API key and click **Save Key**.

Notes:

- Only one key is active at a time.
- Saving a new key replaces the old key.
- If no key is set, API calls return: `Set API key from the API Key tab first.`

## Available Scripts

- `npm run dev` - Runs frontend + backend together
- `npm run dev:client` - Runs only Vite frontend
- `npm run dev:server` - Runs only Express backend
- `npm run lint` - Type check (`tsc --noEmit`)
- `npm run build` - Production frontend build
- `npm run preview` - Preview built frontend

## Troubleshooting

### 1) `Failed to generate tutor response`

Most common causes:

- Invalid/expired Gemini API key
- Missing key in the API Key tab
- Temporary upstream Gemini error

Fix:

- Re-save a valid key from the API Key tab.
- Retry once after a few seconds.

### 2) `EADDRINUSE: address already in use :::8787`

Another process is already using the API port.

Options:

- Stop the process using `8787`
- Or change `PORT` in `.env.local`

### 3) Frontend port `3000` already in use

Vite automatically selects `3001`, `3002`, etc. Use the URL printed in terminal.

## Security Notes

- Do not commit `.env.local` or secrets.
- If a key is accidentally exposed, revoke and rotate it immediately.
- Current API key tab stores the key in browser local storage for convenience; treat local machine access as trusted.
