# Express.js High Performance API

A highly efficient Express.js API demonstrating advanced caching, rate limiting, and asynchronous processing strategies.

## Features

- **Advanced In-Memory Cache (LRU)**: Custom implementation with 60s TTL, auto-cleanup, and stats tracking.
- **Rate Limiting**: Custom implementation supporting burst traffic (10 req/min, burst 5 req/10s).
- **Asynchronous Processing**: Queue-based database simulation with request coalescing to handle concurrent requests efficiently.
- **Type Safety**: Fully written in TypeScript.

## Setup & Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run in Development Mode**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:3000`.

3. **Build & Run Production**
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

### Users

- **GET /api/users/:id**
  - logic: Cache -> Queue(DB)
  - Returns user data by ID.
  - Returns 404 if not found.

- **POST /api/users**
  - Creates a new user (bonus feature).
  - Body: `{ "name": "Name", "email": "email@example.com" }`

### System (Bonus)

- **GET /api/cache-status**
  - Returns current cache statistics (hits, misses, size, avg response time).

- **DELETE /api/cache**
  - Clears the entire cache manually.

## Implementation Details

### Caching Strategy
An **LRU (Least Recently Used)** cache is implemented using a Map structure to preserve insertion order. 
- **TTL**: Entries expire after 60 seconds.
- **Cleanup**: A background interval checks for and removes stale entries every 10 seconds.
- **Stats**: Tracks hits, misses, and response times for monitoring.

### Rate Limiting
A custom middleware implements a **Sliding Window** algorithm for two conditions:
1. **Global Limit**: Max 10 requests per minute per IP.
2. **Burst Limit**: Max 5 requests per 10 seconds per IP.

### Asynchronous Processing & Coalescing
A `DatabaseQueue` service manages "database" fetches.
- **Request Coalescing**: If multiple requests for the same User ID arrive simultaneously, they are "coalesced" into a single database call. All requests await the same Promise, significantly reducing load on the data source.
- **Queue**: Requests are processed via a queue mechanism to simulate async database interactions (200ms delay).

## Testing

Use Postman or Curl to test the endpoints.

**Test Caching:**
1. Call `GET /api/users/1`. Response time should be >200ms (Cache Miss).
2. Call `GET /api/users/1` again immediately. Response time should be <5ms (Cache Hit).

**Test Rate Limiting:**
1. Rapidly refresh the endpoint 6 times within 10 seconds.
2. The 6th request should fail with `429 Too Many Requests`.

**Test Concurrency:**
1. Use a tool like Apache Bench (`ab`) or send simultaneous requests using `Promise.all` in a script.
2. Check server logs/stats to ensure only 1 "DB fetch" occurred for multiple simultaneous requests for the same ID.


**Loom Video**
https://www.loom.com/share/ba388ccde8d248089dddb65fdfce711b