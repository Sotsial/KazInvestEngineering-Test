import { useRef, useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { Message } from "../types";

type Props = {
  messages: Message[];
  isLoading: boolean;
};

export function MessageList({ messages, isLoading }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex-grow overflow-y-auto p-4 space-y-6 flex flex-col custom-scrollbar">
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === "user"
                ? "bg-blue-600 text-white rounded-br-none"
                : "bg-[#1a3873] text-blue-50 rounded-bl-none"
            }`}
          >
            <p className="whitespace-pre-wrap">{msg.text}</p>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex justify-start w-full">
          <div className="bg-[#1a3873] rounded-2xl p-4 rounded-bl-none flex items-center space-x-2">
            <Loader2 className="w-5 h-5 animate-spin text-blue-300" />
            <span className="text-blue-200">Печатает...</span>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
