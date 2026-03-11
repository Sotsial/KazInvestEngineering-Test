import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "./trpc";

const queryClient = new QueryClient();

export function AppContent() {
  const health = trpc.health.useQuery();
  const users = trpc.getUsers.useQuery();

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>SaaS Boilerplate</h1>
      <div>
        <h2>Status</h2>
        <p>API Health: {health.data ? health.data.status : "Loading..."}</p>
      </div>
      <div>
        <h2>Users</h2>
        {users.data ? (
          <ul>
            {users.data.map((user) => (
              <li key={user.id}>
                {user.email} - {user.name}
              </li>
            ))}
          </ul>
        ) : (
          <p>Loading users...</p>
        )}
      </div>
    </div>
  );
}

export function App() {
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: "http://localhost:3001/trpc",
        }),
      ],
    }),
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </trpc.Provider>
  );
}
