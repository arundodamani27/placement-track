
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactLinks from "@/components/ContactLinks";
import { batchLabel, getProfilesByIds, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DriveDetailsPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: drive, error } = await supabase
    .from("drives")
    .select(`
      id,
      company_id,
      role,
      package,
      eligibility,
      drive_date,
      selection_process,
      companies (
        id,
        name,
        website
      )
    `)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    console.error("Failed to load drive:", error.message);
    throw new Error("Unable to load placement drive.");
  }

  if (!drive) notFound();

  const company = Array.isArray(drive.companies)
    ? drive.companies[0]
    : drive.companies;

  if (!company) notFound();

  const { data: experiences, error: experiencesError } = await supabase
    .from("experiences")
    .select("id, rounds, experience, tips, created_at, created_by")
    .eq("drive_id", drive.id)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (experiencesError) {
    console.error("Failed to load experiences:", experiencesError.message);
  }

  const authors = await getProfilesByIds(
    supabase,
    (experiences ?? []).map((e) => e.created_by),
  );

  const dateLabel = drive.drive_date
    ? new Date(`${drive.drive_date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not announced";

  return (
    <main className="min-h-screen bg-[#F6F8FB] px-6 py-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/companies/${company.id}`}
          className="text-sm font-semibold text-[#1B4B91] hover:text-[#102A54]"
        >
          ← Back to {company.name}
        </Link>

        <section className="mt-8 rounded-2xl border border-[#E7EBF2] bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#1B4B91]">
            Placement drive
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#0B1B33] md:text-4xl">
            {drive.role}
          </h1>

          <p className="mt-2 text-lg text-[#5B6B85]">{company.name}</p>

          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-[#1B4B91] hover:underline"
            >
              Visit company website ↗
            </a>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <InfoCard label="Package" value={drive.package || "Not specified"} />
            <InfoCard label="Drive date" value={dateLabel} />
            <InfoCard
              label="Eligibility"
              value={drive.eligibility || "Not specified"}
            />
            <InfoCard
              label="Selection process"
              value={drive.selection_process || "Not announced"}
            />
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#0B1B33]">
                Interview experiences
              </h2>
              <p className="mt-2 text-sm text-[#5B6B85]">
                Experiences shared by students and published after admin review.
              </p>
            </div>
            <Link
              href={`/submit/experience?drive=${drive.id}`}
              className="w-fit shrink-0 rounded-full bg-[#1B4B91] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A54]"
            >
              Attended this drive? Share your experience
            </Link>
          </div>

          {!experiences?.length ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#D8DEE9] bg-white p-8">
              <p className="font-semibold text-[#0B1B33]">
                No approved experiences yet
              </p>
              <p className="mt-2 text-sm text-[#5B6B85]">
                If you sat this drive, be the first to share how it went. It
                helps juniors know what to prepare for.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {experiences.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#E7EBF2] bg-white p-6"
                >
                  <h3 className="text-lg font-semibold text-[#0B1B33]">
                    {item.rounds || "Interview experience"}
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#5B6B85]">
                    {item.experience}
                  </p>
                  {item.tips && (
                    <div className="mt-4 rounded-lg bg-[#F6F8FB] p-4">
                      <p className="text-sm font-semibold text-[#0B1B33]">
                        Preparation tips
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm text-[#5B6B85]">
                        {item.tips}
                      </p>
                    </div>
                  )}
                  <AuthorFooter author={item.created_by ? authors.get(item.created_by) : undefined} />
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function AuthorFooter({ author }: { author?: Profile }) {
  if (!author || !author.full_name.trim()) return null;

  const meta = [author.branch, batchLabel(author.graduation_year)]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EBF2] pt-4">
      <p className="text-sm text-[#5B6B85]">
        Shared by{" "}
        <Link
          href={`/seniors/${author.id}`}
          className="font-semibold text-[#1B4B91] hover:underline"
        >
          {author.full_name}
        </Link>
        {meta && <span className="text-xs"> · {meta}</span>}
      </p>
      {author.open_to_help && <ContactLinks profile={author} />}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#E7EBF2] bg-[#F6F8FB] p-5">
      <p className="text-sm text-[#5B6B85]">{label}</p>
      <p className="mt-2 whitespace-pre-line font-semibold text-[#0B1B33]">
        {value}
      </p>
    </div>
  );
}
