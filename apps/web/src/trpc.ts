import { createTRPCReact } from "@trpc/react-query";
import type { CreateTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@saas/api";

export const trpc: CreateTRPCReact<AppRouter, unknown, any> = createTRPCReact<AppRouter>();
