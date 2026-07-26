"use client";

import Link from "next/link";
import { motion, MotionConfig, type Variants } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { buttonVariants, Card, Chip } from "@heroui/react";

import { INDEXED_RESOURCES } from "@/lib/resources";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Retrieve",
    body: "Your question is embedded and matched against 275 indexed chunks of Stripe's official OpenAPI spec.",
  },
  {
    step: "02",
    title: "Augment",
    body: "The most relevant endpoints and object schemas are pulled into context — nothing else.",
  },
  {
    step: "03",
    title: "Generate",
    body: "An answer is written strictly from that context, with every source cited and linkable.",
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function stagger(delay = 0.08): Variants {
  return { hidden: {}, show: { transition: { staggerChildren: delay } } };
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-dvh w-full flex-col items-center overflow-y-auto bg-paper">
        <div
          aria-hidden
          className="pointer-events-none fixed -top-32 -right-32 h-96 w-96 rounded-full bg-blurple opacity-[0.12] blur-[110px]"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed -bottom-40 -left-40 h-96 w-96 rounded-full bg-verified opacity-[0.06] blur-[120px]"
        />

        <div className="flex w-full max-w-3xl flex-1 flex-col gap-20 px-4 py-16 sm:py-24">
          {/* Hero — orchestrated entrance on load */}
          <motion.section
            variants={stagger(0.1)}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center gap-6 text-center"
          >
            <motion.div variants={fadeUp}>
              <Chip color="success" size="sm" variant="soft" className="font-mono">
                <motion.span
                  className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-verified align-middle"
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                Index ready · 8 resources
              </Chip>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="font-display text-4xl leading-tight font-medium tracking-tight text-ink sm:text-5xl"
            >
              Ask the Stripe API.
              <br />
              Get answers it can prove.
            </motion.h1>

            <motion.p variants={fadeUp} className="max-w-md text-base leading-relaxed text-ink/55">
              A retrieval-grounded assistant built on Stripe&apos;s real OpenAPI spec. Every answer cites the exact
              endpoint or object it came from — and it says so plainly when it doesn&apos;t know.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ y: 0 }} transition={{ duration: 0.15 }}>
                <Link href="/chat" className={buttonVariants({ variant: "primary", size: "lg" }) + " gap-2"}>
                  Open the assistant
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            </motion.div>

            {/* Request/response mockup, echoing the assistant's own visual language */}
            <motion.div
              variants={fadeUp}
              className="mt-6 w-full max-w-lg rounded-xl border border-line bg-paper p-4 text-left shadow-sm"
            >
              <div className="flex items-baseline gap-2 border-b border-line pb-3 font-mono text-sm">
                <span className="font-medium text-blurple">ASK</span>
                <motion.span
                  className="text-ink/70"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                >
                  how do I create a payment intent?
                </motion.span>
              </div>
              <motion.div
                className="flex items-center gap-2 pt-3 font-mono text-[11px] uppercase tracking-wide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.4 }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-verified" />
                <span className="text-verified">200</span>
                <span className="text-ink/40">grounded in 5 sources</span>
              </motion.div>
            </motion.div>
          </motion.section>

          {/* How it works — a real pipeline, so numbering carries real information */}
          <motion.section
            variants={stagger(0.08)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col gap-6"
          >
            <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-wider text-ink/40">
              How it works
            </motion.h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {PIPELINE_STEPS.map((s) => (
                <motion.div key={s.step} variants={fadeUp} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
                  <Card variant="default" className="h-full border border-line bg-paper p-5 shadow-none">
                    <span className="font-mono text-xs text-blurple">{s.step}</span>
                    <h3 className="mt-2 font-display text-lg font-medium text-ink">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{s.body}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* What's indexed — real data, doubles as functional entry points */}
          <motion.section
            variants={stagger(0.04)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col gap-6"
          >
            <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-wider text-ink/40">
              What&apos;s indexed
            </motion.h2>
            <div className="flex flex-wrap gap-2">
              {INDEXED_RESOURCES.map((resource) => (
                <motion.div key={resource.pathPrefix} variants={fadeUp} whileHover={{ y: -2 }}>
                  <Link href={`/chat?q=${encodeURIComponent(resource.starterQuestion)}`}>
                    <Chip variant="secondary" size="md" className="cursor-pointer font-mono hover:bg-blurple-soft">
                      {resource.label}
                    </Chip>
                  </Link>
                </motion.div>
              ))}
            </div>
            <motion.p variants={fadeUp} className="text-sm text-ink/45">
              Scoped deliberately — Payments, Customers, and Subscriptions, not Stripe&apos;s full 400+ endpoint
              surface. A smaller, correct index beats a sprawling, unreliable one.
            </motion.p>
          </motion.section>

          {/* Trust / transparency */}
          <motion.section
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-6"
          >
            <h2 className="font-display text-xl font-medium text-ink">Built to say &quot;I don&apos;t know.&quot;</h2>
            <p className="text-sm leading-relaxed text-ink/60">
              Ask it something outside the indexed spec — like a comparison the retrieved context doesn&apos;t fully
              cover — and it declines rather than guessing. That&apos;s the point of retrieval-augmented generation:
              answers are only as good as what was actually retrieved, and this assistant is built to admit the gap
              instead of filling it with a plausible-sounding fabrication.
            </p>
            <div className="flex items-center gap-1.5 font-mono text-xs text-ink/40">
              <ChevronRight size={12} />
              GitHub Models for inference · local Chroma vector store · zero paid APIs
            </div>
          </motion.section>

          {/* Closing CTA */}
          <motion.section
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            className="flex flex-col items-center gap-4 border-t border-line pt-16 text-center"
          >
            <p className="max-w-sm text-sm text-ink/50">
              Try it on a real question — payment intents, customer objects, subscription cancellation, and more.
            </p>
            <motion.div whileHover={{ y: -2 }} whileTap={{ y: 0 }} transition={{ duration: 0.15 }}>
              <Link href="/chat" className={buttonVariants({ variant: "outline", size: "md" }) + " gap-2"}>
                Open the assistant
                <ArrowUpRight size={15} />
              </Link>
            </motion.div>
          </motion.section>
        </div>

        <footer className="w-full max-w-3xl px-4 pb-10 text-center font-mono text-[11px] text-ink/30">
          Grounded in Stripe&apos;s official OpenAPI spec — not affiliated with Stripe.
        </footer>
      </main>
    </MotionConfig>
  );
}
