# API Rate Limiter (MERN + Redis)

A production-style API rate limiter that prevents API abuse by enforcing configurable request limits. Built with the MERN stack (MongoDB, Express, React, Node.js) and Redis for distributed rate limiting.

## Architecture

```mermaid
graph TD
    Client[Client Request] --> Express[Express.js API]
    
    subgraph "Rate Limiting Layer"
        Express --> Middleware[rateLimiter Middleware]
        Middleware --> PolicyCache[Policy Cache]
        PolicyCache -.-> MongoDB[(MongoDB)]
        
        Middleware --> Router{Determine Algorithm}
        Router --> FW[Fixed Window]
        Router --> SW[Sliding Window]
        Router --> TB[Token Bucket]
        Router --> LB[Leaky Bucket]
        
        FW <--> Redis[(Redis Distributed State)]
        SW <--> Redis
        TB <--> Redis
        LB <--> Redis
    end
    
    Middleware --> Target[Target Controller]
    Target --> Response[HTTP Response]
```

## Why Redis?
Rate limiting requires maintaining state (counters, timestamps) across multiple requests. In a production environment with multiple backend instances (e.g., behind a load balancer), storing this state in-memory on a single Node.js instance would lead to inconsistent limits. **Redis** provides a fast, atomic, and distributed in-memory store, ensuring all backend instances share the exact same rate limit state. Lua scripts are used for complex algorithms to guarantee atomicity and prevent race conditions.

## Why MongoDB?
While Redis holds the ephemeral state of *current* rate limits, **MongoDB** is used to store persistent *policies* and *API keys*. Policies dictate which routes have limits, what algorithms to use, and what those limits are. Storing this in a document database allows for easy management, querying, and updating via an admin dashboard without resetting active counters.

## Rate Limiting Algorithms

1. **Fixed Window Counter**
   - **How it works:** Divides time into fixed windows (e.g., 12:00-12:01). Counts requests in the current window.
   - **Pros:** Simple, memory efficient.
   - **Cons:** Can suffer from traffic spikes at the edge of the windows (allowing 2x limits in a short burst).

2. **Sliding Window Counter / Log**
   - **How it works:** Keeps track of exact timestamps of recent requests using a Redis Sorted Set. Drops requests older than the window size.
   - **Pros:** Highly accurate, smooths out traffic.
   - **Cons:** Higher memory usage as it stores each timestamp.

3. **Token Bucket**
   - **How it works:** Tokens are added to a bucket at a constant rate. Each request costs a token.
   - **Pros:** Allows for sudden bursts of traffic up to the bucket capacity while maintaining an average rate.

4. **Leaky Bucket**
   - **How it works:** Requests enter a bucket. The bucket leaks (processes requests) at a constant rate. If the bucket overflows, requests are rejected.
   - **Pros:** Smooths out bursty traffic into a steady stream.

## Setup Instructions

### Prerequisites
- Docker and Docker Compose

### Running Locally
1. Clone the repository.
2. Ensure Docker daemon is running.
3. Run `docker compose up --build`
4. The backend API is available at `http://localhost:5050`
5. The React Dashboard is available at `http://localhost:5173`

### Environment Variables
**Server (`server/.env`)**
- `PORT=5050`
- `MONGODB_URI=mongodb://mongodb:27017/ratelimiter`
- `REDIS_URL=redis://redis:6379`
- `NODE_ENV=development`

**Client (`client/.env`)**
- `VITE_API_URL=http://localhost:5050`

## Examples & Demo

### Testing the Dashboard
1. Open the dashboard at `http://localhost:5173`.
2. Navigate to **Policies** to create or view rate limit configurations.
3. Navigate to **Test API** to send requests to demo endpoints (`/api/public`, `/api/payment`, etc.) and visualize rate limits in action.

### cURL Examples
```bash
# Public endpoint
curl -i http://localhost:5050/api/public

# Endpoint with API Key
curl -i -H "x-api-key: your-api-key" http://localhost:5050/api/payment
```
Look for these headers in the response:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`
- `Retry-After` (if blocked, HTTP 429)

## Testing

### Load Testing
The project includes an `autocannon` load testing script.
1. `cd server`
2. `npm install`
3. Make sure the server and Redis are running (`docker compose up -d redis server mongodb`)
4. Run the load test:
```bash
npm run test:load
```

## Production Improvements
If deploying this to a real production environment, consider:
- **Redis Cluster:** Use a Redis cluster for high availability and failover.
- **Persistent Storage:** Add persistent storage volumes for MongoDB in production (already added locally in docker-compose).
- **Authentication:** Secure the admin APIs (`/api/admin/*`) with JWT or OAuth.
- **Monitoring:** Export metrics to Prometheus and visualize in Grafana rather than a custom dashboard.
- **Edge Limiting:** Push simple rate limiting rules to edge proxies (e.g., Cloudflare, NGINX) to prevent malicious traffic before it reaches the Node.js application.
