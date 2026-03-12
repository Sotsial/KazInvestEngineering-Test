import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "./trpc";
import type { Message } from "./types";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { MessageList } from "./components/MessageList";
import { ChatInput } from "./components/ChatInput";

const queryClient = new QueryClient();

function ChatPage() {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const chatMutation = trpc.chat.useMutation();

  const handleSend = () => {
    if (!input.trim() || chatMutation.isLoading) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");

    chatMutation.mutate(
      { message: userMsg },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            { role: "ai", text: data.text || "Нет ответа" },
          ]);
        },
        onError: (err) => {
          setMessages((prev) => [
            ...prev,
            { role: "ai", text: "Ошибка: " + err.message },
          ]);
        },
      },
    );
  };

  const toggleListen = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Голосовой ввод не поддерживается в вашем браузере.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ru-RU";
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + text : text));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  return (
    <div className="min-h-screen bg-[#0d2757] text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl flex flex-col h-[90vh]">
        {messages.length === 0 ? (
          <WelcomeScreen />
        ) : (
          <MessageList messages={messages} isLoading={chatMutation.isLoading} />
        )}

        <ChatInput
          input={input}
          isLoading={chatMutation.isLoading}
          isListening={isListening}
          onChange={setInput}
          onSend={handleSend}
          onToggleListen={toggleListen}
        />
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
        <ChatPage />
      </QueryClientProvider>
    </trpc.Provider>
  );
}
