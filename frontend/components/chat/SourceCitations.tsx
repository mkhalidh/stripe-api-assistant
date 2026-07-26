"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import type { SourceCitation } from "@/lib/types";

function label(source: SourceCitation): string {
  if (source.type === "endpoint" && source.method && source.path) {
    return `${source.method} ${source.path}`;
  }
  if (source.type === "schema" && source.schema_name) {
    return `Object: ${source.schema_name}`;
  }
  return source.path ?? source.schema_name ?? "Source";
}

export function SourceCitations({ sources }: { sources: SourceCitation[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (sources.length === 0) return null;

  return (
    <ul className="mt-3 flex flex-col gap-1.5 border-t border-zinc-200 pt-3 dark:border-zinc-800">
      {sources.map((source, i) => {
        const id = `${source.type}-${i}`;
        const isOpen = openId === id;
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : id)}
              className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              aria-expanded={isOpen}
            >
              <ChevronDown
                size={13}
                className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
              <span className="truncate font-mono">{label(source)}</span>
              {source.summary && <span className="truncate text-zinc-400 dark:text-zinc-500"> — {source.summary}</span>}
            </button>
            {isOpen && (
              <pre className="ml-5 mt-1 whitespace-pre-wrap rounded-md bg-zinc-100 p-2 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                {source.snippet}
              </pre>
            )}
          </li>
        );
      })}
    </ul>
  );
}
