import { FormEvent, useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { cn } from "../ui/utils";

interface ChatInputProps {
  onSubmit: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
}

export function ChatInput({
  onSubmit,
  placeholder = "Tapez votre réponse...",
  disabled = false,
  isLoading = false,
}: ChatInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() || disabled || isLoading) return;

    onSubmit(value.trim());
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className={cn(
            "min-h-[56px] max-h-32 resize-none pr-12 py-4",
            "bg-white border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/20",
            "rounded-2xl shadow-sm"
          )}
          rows={1}
        />
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim() || disabled || isLoading}
          className={cn(
            "absolute right-2 bottom-2 h-10 w-10 rounded-xl",
            "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700",
            "shadow-md hover:shadow-lg transition-all duration-200"
          )}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </div>
      <p className="text-xs text-gray-400 mt-2 px-1">
        Appuyez sur Entrée pour envoyer, Shift + Entrée pour une nouvelle ligne
      </p>
    </form>
  );
}
