# MaEase Web Admin Dashboard

A React + Vite admin dashboard application with direct Firebase Firestore integration.

## Features

- 🎨 Modern admin dashboard with sidebar navigation
- 📦 Product management with Firebase Firestore integration
- 🔥 Direct Firebase integration for data storage (no backend server needed)
- 📊 Analytics dashboard with charts and statistics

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

Start the React development server:

```bash
npm run dev
```

This will start the React app on `http://localhost:5173` (or the port Vite assigns).

The application connects directly to Firebase Firestore - no backend server is required.

### Firebase Configuration

Make sure your Firebase configuration is set up in `firebase.js`. The app uses Firebase Firestore for all data operations.

## Project Structure

```
maease-web/
├── src/
│   ├── components/       # React components
│   ├── pages/           # Page components
│   ├── utils/           # Utility functions (Firebase service)
│   ├── context/         # React context providers
│   └── assets/          # Static assets
├── firebase.js          # Firebase configuration
└── package.json
```

## Technologies

- React 19
- Vite
- React Router DOM
- Firebase Firestore
- Tailwind CSS
- Recharts (for analytics charts)
