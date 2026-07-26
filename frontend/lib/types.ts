export type ChatRole = "user" | "assistant";

export interface SourceCitation {
  type: "endpoint" | "schema" | string;
  path: string | null;
  method: string | null;
  operation_id: string | null;
  summary: string | null;
  schema_name: string | null;
  score: number;
  snippet: string;
}

export interface ChatApiResponse {
  answer: string;
  model: string;
  sources: SourceCitation[];
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  sources?: SourceCitation[];
  elapsedMs?: number;
}

export interface IndexedResource {
  label: string;
  pathPrefix: string;
  starterQuestion: string;
}
