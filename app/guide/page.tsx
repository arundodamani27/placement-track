import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Icon, PageHeader, PageShell } from "@/components/ui";
import { button, card, textLink } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Placement 101: a first-year's guide to campus placements",
  description:
    "How campus placements work for engineering students: when they happen, common eligibility rules, the aptitude, coding, technical and HR rounds, and what to work on in each year of college.",
  alternates: { canonical: "/guide" },
  openGraph: {
    title: "Placement 101: a first-year's guide to campus placements",
    description: "When placements happen, the rounds you'll face, and what to do in each year of college.",
    url: "/guide",
    type: "article",
  },
};

const sections = [
  { id: "what", title: "What are campus placements?" },
  { id: "when", title: "When do they happen?" },
  { id: "eligibility", title: "Eligibility" },
  { id: "rounds", title: "The rounds" },
  { id: "by-year", title: "What to do in each year" },
  { id: "use", title: "Using PlacementTrack" },
];

const ROUNDS = [
  {
    name: "Aptitude test",
    body: "Quantitative aptitude (percentages, time & work, probability), logical reasoning and verbal ability. Often the biggest filter — many students are eliminated here, so it's worth practising early.",
  },
  {
    name: "Coding / technical test",
    body: "Two or three programming problems on an online platform, sometimes with MCQs on core CS. Arrays, strings, hashing and basic recursion come up most.",
  },
  {
    name: "Group discussion",
    body: "Not every company holds one. You're judged on clarity, listening and how you build on others' points — not on talking the most.",
  },
  {
    name: "Technical interview",
    body: "Questions on your projects, the language on your resume, OOP, DBMS, OS, networks and DSA. Expect “explain what you built and why”.",
  },
  {
    name: "HR interview",
    body: "Your background, strengths, willingness to relocate, and why this company. Honesty and clear communication matter more than rehearsed answers.",
  },
];

const YEARS = [
  {
    year: "1st year",
    focus: "Build the base",
    items: [
      "Keep your CGPA healthy and avoid backlogs — they decide eligibility later.",
      "Learn one programming language properly (C, Java or Python).",
      "Browse past drives here to see what companies ask for.",
    ],
  },
  {
    year: "2nd year",
    focus: "Problem solving",
    items: [
      "Start data structures & algorithms; solve a few problems every week.",
      "Build small projects you can explain end to end.",
      "Join clubs, hackathons or coding contests.",
    ],
  },
  {
    year: "3rd year",
    focus: "Get placement-ready",
    items: [
      "Aim for an internship and one solid project for your resume.",
      "Practise aptitude regularly and revise core subjects.",
      "Read interview experiences for companies you're targeting; talk to seniors.",
    ],
  },
  {
    year: "4th year",
    focus: "Placement season",
    items: [
      "Polish your resume; do mock interviews with friends or seniors.",
      "Read the experiences for each company before its drive.",
      "After your drives, share your experience here for the next batch.",
    ],
  },
];

export default function GuidePage() {
  return (
    <PageShell width="default">
      <PageHeader
        eyebrow="Placement 101"
        title="Campus placements, explained for first-years"
        description="A general overview of how campus recruitment usually works. Details differ by company and year — always check the drive pages and your placement cell's announcements."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[200px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-lg px-3 py-1.5 text-muted transition hover:bg-surface-secondary hover:text-foreground">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="min-w-0 space-y-14 text-[15px] leading-7 text-foreground">
          <section id="what">
            <h2 className="font-display text-2xl font-semibold tracking-tight">What are campus placements?</h2>
            <p className="mt-3 text-muted">
              Companies visit the college (in person or online) to hire final-year
              students. Each visit is a <strong className="text-foreground">drive</strong>: the company
              announces the role, package and eligibility, students register through the
              placement cell, and then go through a series of selection rounds. Some
              companies also offer internships to pre-final-year students.
            </p>
          </section>

          <section id="when">
            <h2 className="font-display text-2xl font-semibold tracking-tight">When do they happen?</h2>
            <p className="mt-3 text-muted">
              Placement season usually starts around the end of third year or the start of
              fourth year and runs through final year. That sounds far away in first year —
              but the things companies check (CGPA, skills, projects) are built up over all
              four years.
            </p>
          </section>

          <section id="eligibility">
            <h2 className="font-display text-2xl font-semibold tracking-tight">Eligibility</h2>
            <p className="mt-3 text-muted">Each drive lists its own criteria. Common ones:</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ["Minimum CGPA", "Often somewhere around 6–7, higher for some companies."],
                ["No active backlogs", "Many companies won't allow pending backlogs."],
                ["Branch", "Some roles are open only to certain branches."],
                ["10th / 12th marks", "Some companies set a percentage cut-off."],
              ].map(([t, d]) => (
                <li key={t} className={`${card} p-4`}>
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="rounds">
            <h2 className="font-display text-2xl font-semibold tracking-tight">The rounds</h2>
            <p className="mt-3 text-muted">
              Most drives use some combination of these, in roughly this order. Each drive
              page lists the actual process for that company.
            </p>
            <ol className="mt-5 space-y-3">
              {ROUNDS.map((r, i) => (
                <li key={r.name} className={`${card} flex gap-4 p-5`}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-mono text-xs font-medium text-primary">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{r.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="by-year">
            <h2 className="font-display text-2xl font-semibold tracking-tight">What to do in each year</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {YEARS.map((y) => (
                <div key={y.year} className={`${card} p-5`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{y.year}</p>
                    <Badge tone="primary">{y.focus}</Badge>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {y.items.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-6 text-muted">
                        <Icon name="check" className="mt-1 size-4 shrink-0 text-success" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section id="use">
            <h2 className="font-display text-2xl font-semibold tracking-tight">Using PlacementTrack</h2>
            <ul className="mt-4 space-y-3 text-muted">
              <li>
                <Link href="/companies" className={textLink}>Companies</Link> — who has recruited
                from SJEC and how many drives they&apos;ve held.
              </li>
              <li>
                <Link href="/drives" className={textLink}>Drives</Link> — role, package, eligibility,
                selection process, and seniors&apos; write-ups of each round.
              </li>
              <li>
                <Link href="/seniors" className={textLink}>Seniors</Link> — people who&apos;ve offered
                to answer questions. Be specific and polite when you reach out.
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/drives" className={button("primary")}>
                Browse past drives <Icon name="arrow" className="size-4" />
              </Link>
              <Link href="/seniors" className={button("secondary")}>Find a senior</Link>
            </div>
          </section>
        </article>
      </div>
    </PageShell>
  );
}
