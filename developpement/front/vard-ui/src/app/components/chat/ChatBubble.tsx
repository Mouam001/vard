import { ReactNode, forwardRef } from "react";
import { motion } from "motion/react";
import { Bot, User } from "lucide-react";
import { cn } from "../ui/utils";

interface ChatBubbleProps {
  role: "user" | "bot";
  content: string | ReactNode;
  timestamp?: Date;
}

export const ChatBubble = forwardRef<HTMLDivElement, ChatBubbleProps>(
  ({ role, content, timestamp }, ref) => {
    const isBot = role === "bot";

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={cn(
          "flex gap-3 items-start",
          !isBot && "flex-row-reverse"
        )}
      >
        {/* Avatar */}
        <div
          className={cn(
            "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm",
            isBot
              ? "bg-gradient-to-br from-emerald-500 to-teal-600"
              : "bg-gradient-to-br from-blue-500 to-indigo-600"
          )}
        >
          {isBot ? (
            <Bot className="w-5 h-5 text-white" />
          ) : (
            <User className="w-5 h-5 text-white" />
          )}
        </div>

        {/* Message content */}
        <div
          className={cn(
            "flex flex-col gap-1 max-w-[80%] md:max-w-[70%]",
            !isBot && "items-end"
          )}
        >
          <div
            className={cn(
              "rounded-2xl px-4 py-3 shadow-sm",
              isBot
                ? "bg-white border border-gray-200 text-gray-800"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
            )}
          >
            <div className="text-sm leading-relaxed">{content}</div>
          </div>

          {/* Timestamp */}
          {timestamp && (
            <span className="text-xs text-gray-400 px-2">
              {timestamp.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>
      </motion.div>
    );
  }
);

ChatBubble.displayName = "ChatBubble";