import { User } from '../types';
import { mockUsers } from '../data/mockData';

type TaskResolver = (user: User | null) => void;

interface QueueTask {
  id: number;
  resolve: TaskResolver;
}

export class DatabaseQueue {
  private queue: QueueTask[] = [];
  private processing: boolean = false;
  private pendingFetches: Map<number, Promise<User | null>> = new Map();

  // Enqueue a request to fetch user data
  public fetchUser(id: number): Promise<User | null> {
    // Request Coalescing (Req 4)
    if (this.pendingFetches.has(id)) {
      return this.pendingFetches.get(id)!;
    }

    const promise = new Promise<User | null>((resolve) => {
      this.queue.push({ id, resolve });
      this.processQueue();
    });

    this.pendingFetches.set(id, promise);
    
    // Cleanup pending map when done
    promise.finally(() => {
        this.pendingFetches.delete(id);
    });

    return promise;
  }

  // Simulate async processing queue (Req 6)
  private async processQueue() {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      // Process tasks. 
      // Note: "Simulate database call... delay 200ms".
      // To simulate "non-blocking" and high throughput, we can process multiple 
      // or one by one. The requirement says "handle multiple simultaneous requests without blocking".
      // If we await 200ms for each sequentially, it will be slow.
      // So we pop, start the delay, and check next. 
      // However, typical Queue workers might limit concurrency. 
      // Let's grab the current batch.

      const task = this.queue.shift();
      if (task) {
         // We don't await this directly in the loop so we don't block other tasks from starting
         // if we wanted high concurrency. But usually a queue implies serialized or limited concurrency.
         // Let's implement limiting for realism, say 5 concurrent DB connections.
         // For simplicity and "Advanced" requirements, let's just run it.
         this.executeTask(task);
      }
    }

    this.processing = false;
  }

  private async executeTask(task: QueueTask) {
    // Simulate DB delay (Req 3)
    setTimeout(() => {
      const user = mockUsers[task.id] || null;
      task.resolve(user);
    }, 200);
  }
}

export const dbQueue = new DatabaseQueue();
