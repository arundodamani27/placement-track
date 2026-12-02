import Link from "next/link";
import { Eyebrow, Icon, type IconName } from "@/components/ui";
import { button, card } from "@/components/ui/styles";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en-IN",
  audience: { "@type": "EducationalAudience", educationalRole: "student" },
};

const ROUNDS = [
  { title: "Aptitude test", description: "Quant, logical reasoning, verbal" },
  { title: "Coding round", description: "2–3 problems, usually timed online" },
  { title: "Technical interview", description: "Core subjects, projects, DSA" },
  { title: "HR interview", description: "Communication, attitude, fit" },
];

const AUDIENCES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "compass",
    title: "Juniors",
    body: "See which companies visited, what they asked for, and how each round actually went — years before your own placement season.",
  },
  {
    icon: "pen",
    title: "Seniors",
    body: "Share the drives you sat and what you wish you'd known. List yourself as open to help so juniors can reach you.",
  },
  {
    icon: "shield",
    title: "Coordinators",
    body: "Every company, drive and experience is reviewed by a placement coordinator before students see it.",
  },
];

export default function Landing() {
  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      {/* Hero */}
      <section className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-40 -top-40 size-[520px] rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Eyebrow>For SJEC students</Eyebrow>
            <h1 className="mt-5 max-w-3xl font-display text-5xl font-medium leading-[1.06] tracking-tight text-foreground sm:text-6xl">
              Walk into placements
              <span className="block italic text-primary">knowing what to expect.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Seniors share the campus drives they sat — the rounds, the
              questions, what helped. Juniors read, prepare early, and reach
              out when they have questions.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={button("primary", "lg")}>
                Create your account
                <Icon name="arrow" className="size-4" />
              </Link>
              <Link href="/login" className={button("secondary", "lg")}>
                I already have one
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">
              Requires your official @sjec.ac.in email. New to placements?{" "}
              <Link href="/guide" className="font-semibold text-primary hover:underline">
                Read Placement 101
              </Link>{" "}
              — no account needed.
            </p>
          </div>

          {/* What a drive looks like */}
          <div className={`${card} relative mx-auto w-full max-w-md p-6 sm:p-7`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">A typical campus drive</p>
            <p className="mt-1 font-display text-2xl text-foreground">Know every step.</p>

            <ol className="mt-6 space-y-4">
              {ROUNDS.map((round, i) => (
                <li key={round.title} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-mono text-xs font-medium text-primary">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{round.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{round.description}</p>
                  </div>
                </li>
              ))}
              <li className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Icon name="check" className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">Offer</p>
                  <p className="mt-0.5 text-xs text-muted">Read how seniors got here, round by round.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
          <div className="max-w-2xl">
            <Eyebrow>A bridge between batches</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-tight text-foreground sm:text-4xl">
              First-years don&apos;t know what placements involve. Seniors do.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {AUDIENCES.map((a) => (
              <div key={a.title} className="rounded-2xl border border-border bg-background p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon name={a.icon} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{a.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary-soft p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl tracking-tight text-foreground">Start preparing today.</h2>
            <p className="mt-2 max-w-lg text-sm leading-7 text-muted">
              Whether you&apos;re in first year or just finished your final drive —
              there&apos;s a place for you here.
            </p>
          </div>
          <Link href="/register" className={button("primary", "lg")}>
            Join with your SJEC email
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
