import { Request, Response } from 'express';
import { LRUCache } from '../utils/LRUCache';
import { dbQueue } from '../services/dbQueue';
import { User } from '../types';
import { mockUsers } from '../data/mockData';

// Req 2: Initialize LRU Cache (60s TTL)
export const userCache = new LRUCache<User>(60);

export const getUser = async (req: Request, res: Response) => {
  const startTime = Date.now();
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID supplied' });
    return;
  }

  try {
    // 1. Check Cache
    const cachedUser = userCache.get(id.toString());
    if (cachedUser) {
      userCache.recordResponseTime(Date.now() - startTime);
      res.json(cachedUser);
      return;
    }

    // 2. Fetch from DB (via Queue) if not in cache
    const user = await dbQueue.fetchUser(id);

    if (user) {
      // Req 4: Update cache
      if (!userCache.has(id.toString())) {
        userCache.set(id.toString(), user);
      }
      
      userCache.recordResponseTime(Date.now() - startTime);
      res.json(user);
    } else {
      userCache.recordResponseTime(Date.now() - startTime);
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Bonus: Clear cache
export const clearCache = (req: Request, res: Response) => {
  userCache.clear();
  res.json({ message: 'Cache cleared successfully' });
};

// Bonus: Cache Status
export const getCacheStatus = (req: Request, res: Response) => {
  res.json(userCache.getStats());
};

// Bonus: Create User
export const createUser = (req: Request, res: Response) => {
  const { name, email } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: 'Name and email are required' });
    return;
  }

  // Generate ID
  const newId = Object.keys(mockUsers).length + 1;
  const newUser: User = { id: newId, name, email };

  // Save to Mock DB
  mockUsers[newId] = newUser;

  // Cache immediately
  userCache.set(newId.toString(), newUser);

  res.status(201).json(newUser);
};
