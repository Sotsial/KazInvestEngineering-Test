import { MessageSquare } from "lucide-react";

export function WelcomeScreen() {
  return (
    <div className="flex flex-col items-start justify-center flex-grow p-8">
      <div className="bg-blue-600/20 p-3 rounded-xl mb-6">
        <MessageSquare className="w-8 h-8 text-blue-400" />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold mb-4">Hi there!</h1>
      <h2 className="text-3xl md:text-4xl font-semibold mb-6">
        What would you like to know?
      </h2>
      <p className="text-blue-200 text-lg mb-8 max-w-md">
        Use one of the most common prompts below or ask your own question
      </p>
    </div>
  );
}
