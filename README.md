# MaEase Web Admin Dashboard

A React + Vite admin dashboard application with Express backend for managing products.

## Features

- 🎨 Modern admin dashboard with sidebar navigation
- 📦 Product management with Firebase Firestore integration
- 🚀 Express API server for backend operations
- 🔥 Firebase integration for data storage

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

### Running the Application

#### Option 1: Run both server and client together (Recommended)
```bash
npm run dev:all
```

This will start:
- Express server on `http://localhost:3001`
- React app on `http://localhost:5173` (or the port Vite assigns)

#### Option 2: Run separately

**Terminal 1 - Start the Express server:**
```bash
npm run server
```

**Terminal 2 - Start the React app:**
```bash
npm run dev
```

### API Endpoints

- `GET /api/health` - Health check endpoint
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get a single product by ID

### Environment Variables

Create a `.env` file in the root directory (optional):

```env
VITE_API_URL=http://localhost:3001
PORT=3001
```

If not set, the API URL defaults to `http://localhost:3001`.

## Project Structure

```
maease-web/
├── server/
│   └── index.js          # Express server
├── src/
│   ├── components/       # React components
│   ├── pages/           # Page components
│   ├── config/          # Configuration files
│   └── assets/          # Static assets
├── firebase.js          # Firebase configuration
└── package.json
```

## Technologies

- React 19
- Vite
- React Router DOM
- Express.js
- Firebase Firestore
- Tailwind CSS
