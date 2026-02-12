"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useEffect, useState, useMemo } from "react";
import { ChatMessage } from "@/components/builder/chat-message";
import { ChatInput } from "@/components/builder/chat-input";
import { Bot, Loader2 } from "lucide-react";

interface ChatPanelProps {
  projectId: string;
  onArtifactGenerated?: () => void;
}

export function ChatPanel({ projectId, onArtifactGenerated }: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { projectId },
      }),
    [projectId]
  );

  const { messages, sendMessage, status, stop } = useChat({
    transport,
    onFinish: () => {
      onArtifactGenerated?.();
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const isLoading = status === "streaming" || status === "submitted";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput("");
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Chat Header */}
      <div className="h-12 border-b flex items-center px-4 shrink-0">
        <Bot className="h-4 w-4 mr-2 text-primary" />
        <span className="text-sm font-medium">AI Builder Assistant</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4 max-w-md">
              <Bot className="h-12 w-12 text-muted-foreground mx-auto" />
              <h3 className="font-semibold text-lg">
                Ready to build your rent tracker
              </h3>
              <p className="text-sm text-muted-foreground">
                Describe what you want to build. Try something like:
              </p>
              <div className="space-y-2 text-sm">
                <button
                  className="block w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  onClick={() =>
                    setInput(
                      "Create a dashboard page showing rent status, upcoming payments, and recent activity"
                    )
                  }
                >
                  &ldquo;Create a dashboard showing rent status and upcoming
                  payments&rdquo;
                </button>
                <button
                  className="block w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  onClick={() =>
                    setInput(
                      "Build a payment history page with a table showing all past payments, filters, and export"
                    )
                  }
                >
                  &ldquo;Build a payment history page with filters and
                  export&rdquo;
                </button>
                <button
                  className="block w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  onClick={() =>
                    setInput(
                      "Add a maintenance request form where tenants can submit issues with photos and priority"
                    )
                  }
                >
                  &ldquo;Add a maintenance request form with photos and
                  priority&rdquo;
                </button>
              </div>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Generating...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        onStop={stop}
      />
    </div>
  );
}
