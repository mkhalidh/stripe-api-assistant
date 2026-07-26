"use client";

import { useEffect, useRef, useState } from "react";

import { useChat } from "@/hooks/useChat";
import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";
import { ResourceRail } from "./ResourceRail";

export function ChatWindow({ initialDraft }: { initialDraft?: string }) {
  const { messages, status, error, submit, retry } = useChat();
  const [draft, setDraft] = useState(initialDraft ?? "");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  function handleSubmit() {
    submit(draft);
    setDraft("");
  }

  function handleSelectResource(question: string) {
    setDraft(question);
    inputRef.current?.focus();
  }

  return (
    <div className="flex h-[min(680px,85dvh)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-sm md:flex-row">
      <ResourceRail onSelect={handleSelectResource} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-verified" />
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink/40">
            Index ready · 8 resources
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
              <p className="font-display text-lg text-ink/70">Ask the Stripe API anything.</p>
              <p className="max-w-xs text-sm text-ink/40">
                Pick a resource on the left, or type your own question about Payments, Customers, or Subscriptions.
              </p>
            </div>
          )}
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {status === "loading" && (
              <div className="flex items-center gap-1 font-mono text-sm text-ink/40">
                retrieving
                <span className="blinking-cursor">▍</span>
              </div>
            )}
            {status === "error" && error && (
              <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <span>{error}</span>
                <button type="button" onClick={retry} className="self-start font-mono text-xs font-medium underline">
                  retry
                </button>
              </div>
            )}
          </div>
          <div ref={bottomRef} />
        </div>

        <ChatInput ref={inputRef} value={draft} onChange={setDraft} onSubmit={handleSubmit} disabled={status === "loading"} />
      </div>
    </div>
  );
}
