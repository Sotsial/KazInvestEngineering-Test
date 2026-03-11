import fastify from "fastify";
import cors from "@fastify/cors";
import { fastifyRequestHandler } from "@trpc/server/adapters/fastify";
import { appRouter } from "@saas/api";

const server = fastify({
  maxParamLength: 5000,
  logger: true,
});

server.register(cors, {
  origin: true,
});

server.get("/", async () => {
  return { hello: "SaaS API" };
});

server.all("/trpc/*", async (req, res) => {
  const path = (req.params as any)["*"];
  await fastifyRequestHandler({
    router: appRouter,
    createContext: () => ({}),
    req,
    res,
    path,
  });
});

const start = async () => {
  try {
    await server.listen({ port: 3001, host: "0.0.0.0" });
    console.log("Server started on http://localhost:3001");
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
