import { createFileRoute, Link } from "@tanstack/react-router";
import { Target, Handshake, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Surat Support" },
      { name: "description", content: "Surat Support is a community directory that connects businesses and service providers across the Surat industrial area." },
      { property: "og:title", content: "About Surat Support" },
      { property: "og:description", content: "Why we built a directory for the Surat industrial community." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16 sm:px-6">
      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
        About us
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
        Connecting the Surat industrial community — one contact at a time.
      </h1>
      <p className="mt-4 sm:mt-5 max-w-3xl text-base sm:text-lg text-muted-foreground">
        Surat is one of India's fastest growing industrial areas. Every day, factories,
        contractors and workers here need something — water tankers, machinery on rent,
        transport, electricians, safety gear — and often waste hours just finding the right
        phone number. Surat Support solves that.
      </p>

      <div className="mt-10 sm:mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Target,
            title: "Our mission",
            body: "Make it effortless for anyone in Surat to find and reach the right business.",
          },
          {
            icon: Handshake,
            title: "What we do",
            body: "We collect, verify and organise contacts of local suppliers and service providers.",
          },
          {
            icon: Sparkles,
            title: "Why it matters",
            body: "When Surat businesses find each other faster, the whole area grows together.",
          },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary text-primary">
              <c.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">{c.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 sm:mt-16 rounded-2xl border border-border bg-card p-6 sm:p-10" style={{ boxShadow: "var(--shadow-card)" }}>
        <h2 className="text-xl sm:text-2xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-3">
          {[
            { step: "01", title: "Search or view", body: "Pick a category or search for what you need." },
            { step: "02", title: "Find a match", body: "See verified businesses with a short description and location." },
            { step: "03", title: "Contact directly", body: "Call or email them straight from the listing — no middlemen." },
          ].map((s) => (
            <li key={s.step}>
              <div className="text-3xl font-bold text-accent">{s.step}</div>
              <div className="mt-2 font-semibold">{s.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <Link
            to="/directory"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] w-full sm:w-auto"
          >
            Open the directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}