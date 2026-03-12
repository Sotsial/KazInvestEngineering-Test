import React from "react";
import { Mic, Send } from "lucide-react";

type Props = {
  input: string;
  isLoading: boolean;
  isListening: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
  onToggleListen: () => void;
};

export function ChatInput({
  input,
  isLoading,
  isListening,
  onChange,
  onSend,
  onToggleListen,
}: Props) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="w-full p-4 mt-auto">
      <div className="relative flex items-center w-full bg-[#16346b] rounded-2xl border border-blue-800/50 shadow-lg focus-within:ring-2 focus-within:ring-blue-500/50 transition-all duration-300">
        <button
          onClick={onToggleListen}
          className={`p-4 rounded-full transition-colors ${
            isListening
              ? "text-red-400 animate-pulse"
              : "text-blue-400 hover:text-white"
          }`}
          title="Голосовой ввод"
        >
          <Mic className="w-6 h-6" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask whatever you want"
          className="flex-grow bg-transparent text-white placeholder-blue-300/70 outline-none p-4 text-lg"
        />

        <button
          onClick={onSend}
          disabled={!input.trim() || isLoading}
          className="p-4 text-blue-400 hover:text-white disabled:opacity-50 disabled:hover:text-blue-400 transition-colors"
        >
          <Send className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
