import type { Profile } from "@/lib/queries/profiles";

export default function ContactLinks({
  profile,
  size = "sm",
}: {
  profile: Pick<Profile, "linkedin_url" | "contact_email" | "full_name">;
  size?: "sm" | "md";
}) {
  if (!profile.linkedin_url && !profile.contact_email) return null;

  const pad = size === "md" ? "px-4 py-2.5" : "px-3 py-1.5";
  const subject = encodeURIComponent("Placement question from a PlacementTrack junior");

  return (
    <div className="flex flex-wrap gap-2">
      {profile.linkedin_url && (
        <a
          href={profile.linkedin_url}
          target="_blank"
          rel="noopener noreferrer"
          className={`rounded-lg border border-border ${pad} text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary`}
        >
          LinkedIn ↗
        </a>
      )}
      {profile.contact_email && (
        <a
          href={`mailto:${profile.contact_email}?subject=${subject}`}
          className={`rounded-lg bg-primary ${pad} text-xs font-semibold text-on-primary transition hover:bg-primary-hover`}
        >
          Email {profile.full_name?.split(" ")[0] || "them"}
        </a>
      )}
    </div>
  );
}
