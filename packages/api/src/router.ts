import { initTRPC } from "@trpc/server";
import { z } from "zod";
import { prisma } from "@saas/database";

export const t = initTRPC.create();

export const appRouter = t.router({
  health: t.procedure.query(() => {
    return { status: "ok" };
  }),
  getUsers: t.procedure.query(async () => {
    return await prisma.user.findMany();
  }),
  createUser: t.procedure
    .input(z.object({ email: z.string().email(), name: z.string().optional() }))
    .mutation(async ({ input }) => {
      return await prisma.user.create({
        data: input,
      });
    }),
});

export type AppRouter = typeof appRouter;
