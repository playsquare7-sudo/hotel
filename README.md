# Hotel Management System

A luxury-themed, full-stack Hotel Management System built with React, Node.js, and PostgreSQL.

## Features
- **Authentication**: Secure Login/Signup with role-based access.
- **Dashboard**: Real-time statistics and overview.
- **Room Management**: Track room status, types, and pricing.
- **Booking System**: Manage guest reservations and check-ins.
- **Restaurant Module**: Digital menu and table ordering system.
- **Event Module**: Banquet and conference scheduling.

## Prerequisites
- **Node.js**: v18 or higher.
- **PostgreSQL**: A running instance with a database created.

## Local Setup Instructions

1. **Extract the ZIP folder** and open the directory in VS Code.

2. **Environment Variables**:
   Create a `.env` file in the root directory and add:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/hotel_db
   SESSION_SECRET=your_random_secret_here
   ```
   *Replace the `DATABASE_URL` with your actual local PostgreSQL connection string.*

3. **Install Dependencies**:
   Open your terminal and run:
   ```bash
   npm install
   ```

4. **Initialize Database**:
   Push the schema to your local database:
   ```bash
   npm run db:push
   ```

5. **Run the Application**:
   Start both the backend and frontend in development mode:
   ```bash
   npm run dev
   ```

6. **Access the App**:
   Open [http://localhost:5000](http://localhost:5000) in your browser.

## Default Admin Credentials
- **Username**: `admin`
- **Password**: `admin123`
*(These are seeded automatically on the first run if the database is empty)*
