"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import type { SourceCitation } from "@/lib/types";

const METHOD_COLOR: Record<string, string> = {
  GET: "text-blurple",
  POST: "text-verified",
  DELETE: "text-rose-600",
  PATCH: "text-amber-600",
  PUT: "text-amber-600",
};

function label(source: SourceCitation): string {
  if (source.type === "endpoint" && source.method && source.path) {
    return `${source.method} ${source.path}`;
  }
  if (source.type === "schema" && source.schema_name) {
    return `object · ${source.schema_name}`;
  }
  return source.path ?? source.schema_name ?? "source";
}

export function SourceCitations({ sources }: { sources: SourceCitation[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (sources.length === 0) return null;

  return (
    <div className="mt-3 border-t border-line pt-3">
      <span className="font-mono text-[10px] uppercase tracking-wider text-ink/35">Sources</span>
      <ul className="mt-1.5 flex flex-col">
        {sources.map((source, i) => {
          const id = `${source.type}-${i}`;
          const isOpen = openId === id;
          const methodColor = source.method ? METHOD_COLOR[source.method] ?? "text-ink/60" : "text-ink/60";
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : id)}
                className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs text-ink/60 hover:bg-blurple-soft"
                aria-expanded={isOpen}
              >
                <ChevronRight
                  size={12}
                  className={`shrink-0 text-ink/30 transition-transform ${isOpen ? "rotate-90" : ""}`}
                />
                <span className={`truncate font-mono ${methodColor}`}>{label(source)}</span>
                {source.summary && <span className="truncate text-ink/40"> — {source.summary}</span>}
              </button>
              {isOpen && (
                <pre className="ml-5 mt-1 mb-1 whitespace-pre-wrap rounded-md bg-blurple-soft p-2 font-mono text-[11px] leading-relaxed text-ink/70">
                  {source.snippet}
                </pre>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
