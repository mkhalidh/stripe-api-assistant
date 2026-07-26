import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ChatWindow } from "@/components/chat/ChatWindow";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center gap-4 overflow-y-auto bg-paper px-4 py-6 sm:py-10">
      <div
        aria-hidden
        className="pointer-events-none fixed -top-32 -right-32 h-96 w-96 rounded-full bg-blurple opacity-[0.12] blur-[110px]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -bottom-40 -left-40 h-96 w-96 rounded-full bg-verified opacity-[0.06] blur-[120px]"
      />

      <div className="flex w-full max-w-4xl items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-mono text-xs text-ink/40 transition-colors hover:text-blurple"
        >
          <ArrowLeft size={13} />
          back
        </Link>
        <div className="text-center md:hidden">
          <h1 className="font-display text-xl font-medium text-ink">Stripe API Assistant</h1>
        </div>
        <span className="w-10" aria-hidden />
      </div>

      <ChatWindow initialDraft={q} />

      <p className="font-mono text-[11px] text-ink/30">
        Grounded in Stripe&apos;s official OpenAPI spec — not affiliated with Stripe.
      </p>
    </main>
  );
}
