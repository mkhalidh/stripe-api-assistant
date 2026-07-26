"use client";

import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

import type { ChatMessage } from "@/lib/types";
import { SourceCitations } from "./SourceCitations";

export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex items-baseline gap-2 border-b border-line pb-3 font-mono text-sm"
      >
        <span className="shrink-0 font-medium text-blurple">ASK</span>
        <span className="text-ink">{message.content}</span>
      </motion.div>
    );
  }

  const sourceCount = message.sources?.length ?? 0;
  const grounded = sourceCount > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.05 }}
      className="rounded-xl border border-line bg-paper p-4"
    >
      <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide">
        <span className={`h-1.5 w-1.5 rounded-full ${grounded ? "bg-verified" : "bg-amber-500"}`} />
        <span className={grounded ? "text-verified" : "text-amber-600"}>{grounded ? "200" : "204"}</span>
        <span className="text-ink/40">
          {grounded ? `grounded in ${sourceCount} source${sourceCount === 1 ? "" : "s"}` : "no direct match"}
        </span>
        {typeof message.elapsedMs === "number" && (
          <span className="ml-auto text-ink/30 normal-case tracking-normal">{message.elapsedMs}ms</span>
        )}
      </div>

      <div className="flex flex-col gap-2 text-sm leading-relaxed text-ink [&_code]:rounded [&_code]:bg-blurple-soft [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-ink [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-paper [&_ul]:list-disc [&_ul]:pl-5 [&_strong]:font-semibold">
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{message.content}</ReactMarkdown>
      </div>

      {message.sources && <SourceCitations sources={message.sources} />}
    </motion.div>
  );
}
