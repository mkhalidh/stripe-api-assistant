import type { ChatApiResponse } from "./types";

export class ChatApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "ChatApiError";
  }
}

export async function askQuestion(question: string): Promise<ChatApiResponse> {
  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
  } catch {
    throw new ChatApiError("Could not reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail as string | undefined;
    if (response.status === 503) {
      throw new ChatApiError(detail ?? "The assistant is warming up or the model is unavailable. Try again shortly.", 503);
    }
    throw new ChatApiError(detail ?? "Something went wrong answering that question.", response.status);
  }

  return response.json();
}
