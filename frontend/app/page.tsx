import { ChatWindow } from "@/components/chat/ChatWindow";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-zinc-50 p-6 dark:bg-black">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Stripe API Assistant</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Grounded in Stripe&apos;s official OpenAPI spec — Payments, Customers, Subscriptions.
        </p>
      </div>
      <ChatWindow />
    </div>
  );
}
