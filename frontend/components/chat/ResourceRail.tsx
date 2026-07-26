"use client";

import { INDEXED_RESOURCES } from "@/lib/resources";

export function ResourceRail({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-line md:h-full md:w-56 md:border-r">
      <div className="hidden shrink-0 flex-col gap-1 border-b border-line px-4 py-5 md:flex">
        <span className="font-display text-lg font-medium tracking-tight text-ink">Stripe API Assistant</span>
        <span className="font-mono text-[11px] uppercase tracking-wide text-ink/40">Indexed resources</span>
      </div>
      <nav className="flex gap-2 overflow-x-auto px-3 py-3 md:flex-col md:gap-0.5 md:overflow-visible md:py-2">
        {INDEXED_RESOURCES.map((resource) => (
          <button
            key={resource.pathPrefix}
            type="button"
            onClick={() => onSelect(resource.starterQuestion)}
            className="group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left font-mono text-xs text-ink/70 transition-colors hover:bg-blurple-soft hover:text-blurple md:whitespace-normal"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink/20 group-hover:bg-blurple" />
            {resource.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
