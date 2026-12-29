# CraveBite — Online Food Application

Full-stack boutique food delivery platform containing both the **Customer App (React Native / Expo)** and the **Admin Dashboard + Express/MongoDB Backend**.

## Structure
- **`customer-app/`** — CraveBite luxury customer-facing mobile & web app (Expo SDK 52, Expo Router, NativeWind v4, Reanimated 3, Moti, Zustand)
- **`admin-app/`** — Admin Dashboard (React + Vite) with live order management, menu manager, and restaurant deletion
- **`admin-app/backend/`** — Express + MongoDB + Cloudinary REST API (`PORT=5000`)

## Quick Start

### 1. Backend API (`admin-app/backend`)
Copy `admin-app/backend/.env.example` to `admin-app/backend/.env` and set your MongoDB URI and optional Cloudinary credentials:
```bash
cd admin-app/backend
npm install
npm start
```
Runs at `http://localhost:5000/api`.

### 2. Admin Dashboard (`admin-app`)
```bash
cd admin-app
npm install
npx vite --port 5175
```
Runs at `http://localhost:5175`.

### 3. Customer App (`customer-app`)
```bash
cd customer-app
npm install --legacy-peer-deps
npm run web
```
Runs at `http://localhost:5173` (or run `npm start` for Expo Go).

## Key Features
- Live bidirectional sync between CraveBite customer checkout and the Admin Dashboard (`POST /api/orders`, `GET /api/restaurants`, `DELETE /api/restaurants/:id`)
- All restaurant covers & dish photography stored on **Cloudinary** (`foodexpress/menu`)
- Luxury light-mode editorial UI with Veg Mode, instant search, cuisine pills, customization bottom sheets, floating glassmorphic cart bar, and toast confirmations
