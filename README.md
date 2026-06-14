# API Rate Limiter Simulator

An interactive, visual educational tool and production-ready rate limiter API built with the **MERN Stack** and **Upstash Redis**. It allows you to create dynamic rate limiting policies and visually test how different algorithms behave under various traffic conditions.

## Key Features
- **Dynamic Policies:** Create, edit, and delete rate limit rules on the fly via the Secret Admin panel.
- **Visual Simulator:** Send single requests or traffic bursts to see exactly when and why requests are allowed or blocked.
- **Multiple Algorithms:** Explore `Fixed Window`, `Sliding Window`, `Token Bucket`, and `Leaky Bucket`.
- **Distributed State:** Uses Redis to maintain limits synchronously across potential multiple server instances.

## Tech Stack
- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas (Cloud)
- **Cache / Limiter State:** Upstash Redis (Cloud)

---

## Setup Instructions

This project does **not** require Docker. It runs natively using Node.js.

### 1. Environment Variables
In the `server` directory, copy `.env.example` to `.env` and fill in your cloud database credentials:
```env
PORT=5050
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/...
REDIS_URL=rediss://default:<password>@<upstash-endpoint>.upstash.io:6379
```

### 2. Install & Start Backend
Open a terminal in the `server` folder:
```bash
cd server
npm install

# (Optional) Seed the database with 5 default scenario policies
node seed.js 

# Start the development server
npm run dev
```

### 3. Install & Start Frontend
Open a new terminal in the `client` folder:
```bash
cd client
npm install
npm run dev
```

The application is now running at **[http://localhost:5173](http://localhost:5173)**!

---

## Usage

1. Open the app to view the **Landing Page**, which dynamically lists all active API policies fetched from MongoDB.
2. Click on any card to enter the **Simulator Workspace** for that specific API rule.
3. Use the **Secret Admin** link in the top right to view metrics or create custom API policies.
4. Try sending a massive burst of requests from the Simulator to see the selected algorithm (like Token Bucket) in action!

## Load Testing
You can benchmark the raw backend performance using the built-in `autocannon` script:
```bash
cd server
npm run test:load
```
