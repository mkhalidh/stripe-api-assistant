"use client";

import { useCallback, useRef, useState } from "react";

import { askQuestion, ChatApiError } from "@/lib/api";
import type { ChatMessage } from "@/lib/types";

type Status = "idle" | "loading" | "error";

function makeId() {
  return Math.random().toString(36).slice(2);
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const lastQuestionRef = useRef<string | null>(null);

  const submit = useCallback(async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || status === "loading") return;

    lastQuestionRef.current = trimmed;
    setError(null);
    setStatus("loading");
    setMessages((prev) => [...prev, { id: makeId(), role: "user", content: trimmed }]);

    const startedAt = performance.now();

    try {
      const response = await askQuestion(trimmed);
      const elapsedMs = Math.round(performance.now() - startedAt);
      setMessages((prev) => [
        ...prev,
        { id: makeId(), role: "assistant", content: response.answer, sources: response.sources, elapsedMs },
      ]);
      setStatus("idle");
    } catch (err) {
      const message = err instanceof ChatApiError ? err.message : "Something went wrong.";
      setError(message);
      setStatus("error");
    }
  }, [status]);

  const retry = useCallback(() => {
    if (lastQuestionRef.current) {
      submit(lastQuestionRef.current);
    }
  }, [submit]);

  return { messages, status, error, submit, retry };
}
