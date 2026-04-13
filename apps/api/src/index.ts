import { config } from 'dotenv';
config();

import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import compress from '@fastify/compress';
import rateLimit from '@fastify/rate-limit';
import underPressure from '@fastify/under-pressure';
import { clerkPlugin, getAuth } from '@clerk/fastify';
import { env } from './env.js';
import { healthRoutes } from './routes/health.js';
import { userRoutes } from './routes/user.js';

const fastify = Fastify({
  logger: {
    level: env.NODE_ENV === 'development' ? 'info' : 'warn',
    transport:
      env.NODE_ENV === 'development'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
  },
});

declare module 'fastify' {
  interface FastifyRequest {
    auth: ReturnType<typeof getAuth>;
  }
}

async function bootstrap() {
  await fastify.register(helmet, { contentSecurityPolicy: false });
  await fastify.register(compress);

  await fastify.register(cors, {
    origin: (origin, cb) => {
      const allowed = [env.FRONTEND_URL, 'http://localhost:5173'];
      if (!origin || allowed.some((o) => origin.startsWith(o))) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
  });

  await fastify.register(rateLimit, { max: 100, timeWindow: '1 minute' });

  await fastify.register(underPressure, {
    maxEventLoopDelay: 1000,
    maxHeapUsedBytes: 500 * 1024 * 1024,
    retryAfter: 50,
  });

  await fastify.register(clerkPlugin, {
    secretKey: env.CLERK_SECRET_KEY,
    publishableKey: env.CLERK_PUBLISHABLE_KEY,
  });

  fastify.addHook('preHandler', async (request) => {
    request.auth = getAuth(request);
  });

  await fastify.register(healthRoutes, { prefix: '/api/v1' });
  await fastify.register(userRoutes, { prefix: '/api/v1' });

  await fastify.listen({ port: env.PORT, host: '0.0.0.0' });
  fastify.log.info(`API running on http://0.0.0.0:${env.PORT}`);
}

bootstrap().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
