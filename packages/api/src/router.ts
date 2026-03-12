import { initTRPC } from "@trpc/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const t = initTRPC.create();

export const appRouter = t.router({
  health: t.procedure.query(() => {
    return { status: "ok" };
  }),
  chat: t.procedure
    .input(z.object({ message: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: input.message,
        });
        return { text: response.text };
      } catch (error) {
        console.error("Gemini API Error:", error);
        throw new Error("Failed to get response from Gemini API");
      }
    }),
});

export type AppRouter = typeof appRouter;
