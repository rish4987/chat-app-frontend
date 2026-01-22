# Chat Frontend (React + Vite)

## Setup

- **Install**: `npm i`
- **Run dev**: `npm run dev`
- **Build**: `npm run build`
- **Preview build**: `npm run preview`

## Environment

- Copy `env.example` → `.env.local` and adjust:
  - `VITE_API_URL` (default: `http://localhost:5000/api`)
  - `VITE_SOCKET_URL` (default: `http://localhost:5000`)

## Notes

- Uses **Redux Toolkit** for auth state, **React Router** for routing, **Axios** for API calls, and **socket.io-client** for realtime chat.
