"use client";

import { forwardRef, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(function ChatInput(
  { value, onChange, onSubmit, disabled },
  ref,
) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-line bg-paper p-3">
      <div className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 focus-within:border-blurple">
        <span className="shrink-0 select-none font-mono text-xs font-medium text-blurple">ASK</span>
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="how do I create a payment intent?"
          className="max-h-40 flex-1 resize-none bg-transparent text-sm text-ink outline-none placeholder:text-ink/35"
        />
      </div>
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blurple text-white transition-opacity disabled:opacity-30"
        aria-label="Send question"
      >
        <ArrowUp size={16} />
      </button>
    </form>
  );
});
