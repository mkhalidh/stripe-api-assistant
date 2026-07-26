"use client";

import { useEffect, useRef } from "react";

import { useChat } from "@/hooks/useChat";
import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";

export function ChatWindow() {
  const { messages, status, error, submit, retry } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  return (
    <div className="flex h-[80vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="mt-10 text-center text-sm text-zinc-400 dark:text-zinc-600">
            Ask a question about the Stripe API — Payments, Customers, or Subscriptions.
          </p>
        )}
        <div className="flex flex-col gap-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {status === "loading" && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm text-zinc-400 dark:bg-zinc-900 dark:text-zinc-600">
                Thinking…
              </div>
            </div>
          )}
          {status === "error" && error && (
            <div className="flex justify-start">
              <div className="flex flex-col gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                <span>{error}</span>
                <button type="button" onClick={retry} className="self-start text-xs font-medium underline">
                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
        <div ref={bottomRef} />
      </div>
      <ChatInput onSubmit={submit} disabled={status === "loading"} />
    </div>
  );
}
