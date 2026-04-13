import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { clerkClient } from '@clerk/fastify';

export const userRoutes: FastifyPluginAsync = async (fastify) => {
  // Get current user profile (syncs from Clerk if not yet in DB)
  fastify.get('/me', async (request, reply) => {
    const auth = request.auth;
    if (!auth?.userId) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const clerkUserId = auth.userId;

    // Try to find user in our DB
    let [user] = await db.select().from(users).where(eq(users.clerkId, clerkUserId));

    if (!user) {
      // Sync from Clerk
      const clerkUser = await clerkClient.users.getUser(clerkUserId);
      const email = clerkUser.emailAddresses[0]?.emailAddress ?? '';

      const [newUser] = await db
        .insert(users)
        .values({
          clerkId: clerkUserId,
          email,
          firstName: clerkUser.firstName,
          lastName: clerkUser.lastName,
        })
        .returning();

      user = newUser!;
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
    };
  });
};
