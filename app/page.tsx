
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const ROUNDS = [
  { number: "01", title: "Aptitude", description: "Quantitative and logical reasoning" },
  { number: "02", title: "Coding", description: "Programming and problem solving" },
  { number: "03", title: "Technical", description: "Core concepts and projects" },
  { number: "04", title: "HR", description: "Communication and culture fit" },
  { number: "05", title: "Offer", description: "The final outcome" },
] as const;

const FEATURES = [
  {
    icon: "01",
    title: "Explore companies",
    description:
      "Discover companies that recruit on campus. Understand their roles, opportunities and recruitment history.",
    link: "/companies",
    action: "Explore directory",
  },
  {
    icon: "02",
    title: "Understand recruitment",
    description:
      "Learn about eligibility, packages, drive dates and selection processes.",
    link: "/drives",
    action: "Explore drives",
  },
  {
    icon: "03",
    title: "Learn from seniors",
    description:
      "Use shared recruitment knowledge to understand interview rounds and prepare with confidence.",
    link: "/companies",
    action: "Start exploring",
  },
] as const;

const STEPS = [
  {
    number: "01",
    title: "Discover",
    description:
      "Find companies and explore the opportunities available to students.",
  },
  {
    number: "02",
    title: "Prepare",
    description:
      "Understand eligibility, recruitment stages and selection processes.",
  },
  {
    number: "03",
    title: "Contribute",
    description:
      "Share useful placement information so the next student can prepare better.",
  },
] as const;

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isVerifiedStudent =
    !!user &&
    !!user.email_confirmed_at &&
    !!user.email?.toLowerCase().endsWith("@sjec.ac.in");

  const exploreHref = isVerifiedStudent ? "/companies" : "/login";
  const registerHref = isVerifiedStudent ? "/companies" : "/register";
  const submitHref = isVerifiedStudent ? "/submit" : "/register";
  const driveHref = isVerifiedStudent ? "/submit/drive" : "/register";

  return (
    <div className="overflow-hidden bg-background text-foreground">

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-40 -top-40 size-[520px] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -left-40 top-80 size-[380px] rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 md:pb-28 md:pt-24 lg:grid-cols-[1.1fr_0.9fr]">

          {/* Hero content */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface/80 px-3.5 py-2 shadow-sm">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold tracking-wide text-primary">
                BUILT FOR THE SJEC COMMUNITY
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl font-(family-name:--font-display) text-5xl font-medium leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-[68px]">
              Your placement journey,
              <span className="block italic text-primary">
                one step ahead.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-muted sm:text-lg">
              Discover companies, understand recruitment drives and learn
              from real placement experiences shared by your campus
              community. Prepare with knowledge, not guesswork.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={exploreHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/10 transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {isVerifiedStudent ? "Explore companies" : "Student sign in"}
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href={registerHref}
                className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {isVerifiedStudent ? "Explore placement history" : "Join the community"}
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted">
              <span className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  ✓
                </span>
                College community focused
              </span>

              <span className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  ✓
                </span>
                Admin-reviewed submissions
              </span>
            </div>
          </div>

          {/* Placement roadmap */}
          <div className="relative mx-auto w-full max-w-[490px]">
            <div className="absolute -inset-5 rounded-[32px] bg-gradient-to-br from-primary/15 via-primary/5 to-transparent blur-2xl" />

            <div className="relative rounded-3xl border border-border bg-surface p-5 shadow-2xl shadow-black/5 sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Placement roadmap
                  </p>
                  <h2 className="mt-1 font-(family-name:--font-display) text-2xl text-foreground">
                    Know what comes next.
                  </h2>
                </div>

                <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="size-6"
                    aria-hidden="true"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                    <path d="M8 7h8M8 11h6" />
                  </svg>
                </div>
              </div>

              <div className="py-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Recruitment journey
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Understand each stage of a drive
                    </p>
                  </div>

                  <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                    5 stages
                  </span>
                </div>

                <div className="space-y-5">
                  {ROUNDS.map((round, index) => (
                    <div key={round.number} className="relative flex gap-4">
                      {index !== ROUNDS.length - 1 && (
                        <div className="absolute left-[17px] top-9 h-8 w-px bg-border" />
                      )}

                      <div
                        className={`relative z-10 flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          index === 4
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {round.number}
                      </div>

                      <div className="min-w-0 flex-1 pt-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {round.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {round.description}
                        </p>
                      </div>

                      {index === 4 && (
                        <span className="self-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Goal
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-background p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-surface text-primary shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="size-5"
                      aria-hidden="true"
                    >
                      <path d="M12 3v18M3 12h18" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Knowledge shared. Opportunities discovered.
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Every contribution helps the next batch.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-border bg-surface px-4 py-3 shadow-xl sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Your campus
              </p>
              <p className="mt-1 text-sm font-bold text-foreground">
                SJEC Mangaluru
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Value proposition */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-3 sm:px-8">
          {[
            {
              title: "Campus focused",
              description: "Placement knowledge for the SJEC community.",
            },
            {
              title: "Structured information",
              description: "Company, drive and interview details in one place.",
            },
            {
              title: "Community powered",
              description: "Students contribute. Admins review and verify.",
            },
          ].map((item, index) => (
            <div
              key={item.title}
              className={`flex gap-4 ${
                index !== 0 ? "sm:border-l sm:border-border sm:pl-7" : ""
              }`}
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                0{index + 1}
              </span>

              <div>
                <h2 className="text-sm font-bold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-6 text-muted">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Everything in one place
          </p>

          <h2 className="mt-4 font-(family-name:--font-display) text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">
            Less searching.
            <span className="italic text-primary"> More preparing.</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
            Get a clearer picture of campus recruitment with structured
            information contributed by students and reviewed by admins.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.icon}
              className="group flex flex-col rounded-2xl border border-border bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 font-(family-name:--font-plex-mono) text-sm font-medium text-primary transition group-hover:bg-primary group-hover:text-white">
                {feature.icon}
              </span>

              <h3 className="mt-7 text-lg font-bold text-foreground">
                {feature.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-7 text-muted">
                {feature.description}
              </p>

              <Link
                href={isVerifiedStudent ? feature.link : "/login"}
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-primary transition group-hover:gap-3 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                {isVerifiedStudent ? feature.action : "Sign in to explore"}
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Simple by design
              </p>
              <h2 className="mt-4 font-(family-name:--font-display) text-4xl tracking-tight text-foreground sm:text-5xl">
                How it works
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-muted">
              A shared knowledge base grows stronger when everyone
              contributes. Here is how PlacementTrack brings it together.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.number} className="relative">
                <div className="flex items-center gap-4">
                  <span className="font-(family-name:--font-plex-mono) text-4xl font-medium tracking-tight text-primary/40">
                    {step.number}
                  </span>

                  {index !== 2 && (
                    <div className="hidden h-px flex-1 bg-border md:block" />
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold text-foreground">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-7 text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contribution CTA */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="relative overflow-hidden rounded-[28px] bg-[#102A54] px-7 py-14 dark:bg-[#172b49] sm:px-12 md:px-16 md:py-16">
          <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-16 size-64 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-100">
              Make a difference
            </span>

            <h2 className="mt-6 font-(family-name:--font-display) text-4xl leading-tight text-white sm:text-5xl">
              Your knowledge can make someone&apos;s next step easier.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100/80 sm:text-base">
              Help build a reliable placement resource for future batches.
              Suggest a company or contribute recruitment information
              through PlacementTrack.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={submitHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#102A54] transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {isVerifiedStudent ? "Suggest a company" : "Join the community"}
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href={driveHref}
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {isVerifiedStudent ? "Add a recruitment drive" : "Register with SJEC email"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
