import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Express High Performance API',
      version: '1.0.0',
      description: 'API documentation for the User Data service with Caching and Rate Limiting',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
          },
        },
        CacheStats: {
          type: 'object',
          properties: {
            size: { type: 'integer', description: 'Current number of items in cache' },
            hits: { type: 'integer', description: 'Total cache hits' },
            misses: { type: 'integer', description: 'Total cache misses' },
            avgResponseTimeMs: { type: 'number', description: 'Average response time in milliseconds' },
          },
        },
        Error: {
            type: 'object',
            properties: {
                error: { type: 'string', example: 'Error message description' }
            }
        }
      },
    },
  },
  apis: ['./src/routes.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
