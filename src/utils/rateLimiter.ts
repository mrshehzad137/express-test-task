import { Request, Response, NextFunction } from 'express';

interface ClientHistory {
  timestamps: number[];
}

// In-memory store for rate limiting (production would use Redis)
const clients = new Map<string, ClientHistory>();

const WINDOW_1_MS = 60 * 1000; // 1 minute
const LIMIT_1 = 10;

const WINDOW_2_MS = 10 * 1000; // 10 seconds
const LIMIT_BURST = 5;

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();

  const history = clients.get(ip) || { timestamps: [] };
  
  // Filter out old timestamps
  history.timestamps = history.timestamps.filter(ts => now - ts < WINDOW_1_MS);

  // Check limits
  // 1. Minute limit
  if (history.timestamps.length >= LIMIT_1) {
    res.status(429).json({ error: 'Too many requests. Limit is 10 requests per minute.' });
    return;
  }

  // 2. Burst limit (10s window)
  const recentTimestamps = history.timestamps.filter(ts => now - ts < WINDOW_2_MS);
  if (recentTimestamps.length >= LIMIT_BURST) {
    res.status(429).json({ error: 'Too many requests efficiently. Burst limit is 5 requests per 10 seconds.' });
    return;
  }

  // Record request
  history.timestamps.push(now);
  clients.set(ip, history);

  next();
};
