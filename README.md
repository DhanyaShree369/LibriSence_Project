# LibriSense – Smart Micro-Location & Real-Time Desk & Book Tracking

A beginner-friendly full-stack MVP using React, Vite, Node.js, Express, Mongoose and MongoDB Atlas.

## Features
- Search and add books with physical shelf coordinates (floor, zone, shelf, bay).
- Issue and return books.
- Visual shelf-location panel.
- Study desk availability for a selected two-hour slot.
- Desk reservations with server-side overlap checking.
- Misplaced-book reports and admin resolution.
- Dashboard statistics.

## Requirements
- Node.js (LTS recommended) and npm
- VS Code
- MongoDB Atlas account

## 1. Configure MongoDB Atlas
1. Sign in at https://cloud.mongodb.com/
2. Create or select a free cluster.
3. In **Database Access**, create a database username and password.
4. In **Network Access**, add your current IP address. For a temporary classroom demo only, you may use `0.0.0.0/0`; remove this broad access after the demo.
5. Select **Connect > Drivers > Node.js** and copy the connection string.
6. In `server`, copy `.env.example` to `.env`.
7. Replace the placeholder URI with your Atlas URI. Replace `<password>` with your database user's password (URL-encode special characters in the password). Keep the database name `librisense`.

Never share or commit your `.env` file.

## 2. Install backend dependencies
Open a terminal in the project root:

```bash
cd server
npm install
```

Create `server/.env` with:

```env
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/librisense?retryWrites=true&w=majority
```

Start the backend:

```bash
npm run dev
```

You should see `MongoDB connected` and `LibriSense API running on http://localhost:5000`.

## 3. Install frontend dependencies
Open a SECOND terminal in the project root:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## 4. First run
The application automatically creates sample books and 12 sample desks if the collections are empty. You can then add books, issue/return them, reserve desks and submit misplaced-book reports.

## Demo limitations
This is an academic MVP. It uses a simple name field instead of secure institutional login. Desk occupancy is derived from reservations, not physical IoT sensors. Book shelf locations are expected locations maintained by the librarian; students report discrepancies. For real deployment, add authentication/roles, audit controls, validation, rate limiting, backups and HTTPS.
