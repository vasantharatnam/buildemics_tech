export const instant = false;

import { requireAuthUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { signOut } from "../login/actions";
import Link from "next/link";
import { publishProfile, updateConsent } from "./publication";
import { saveDraft } from "./actions";

const notices: Record<string, string> = {
  "consent-on": "Consent saved. You can publish your draft.",
  withdrawn: "Consent withdrawn. Your public profile is unavailable.",
  "consent-required": "Enable directory consent before publishing.",
  "draft-incomplete": "Save a name and headline before publishing.",
  published: "Your reviewed profile is now public.",
};

function lines(value: unknown) {
  return Array.isArray(value) ? value.filter(item => typeof item === "string").join("\n") : "";
}

export default async function ProfilePage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const authUserId = await requireAuthUserId();
  const { draft, directoryConsent, publishedProfile } = await prisma.student.findUniqueOrThrow({
    where: { authUserId }, select: { draft: true, directoryConsent: true, publishedProfile: { select: { slug: true } } },
  });
  const { notice } = await searchParams;
  const fields = [
    ["name", "Name", draft?.name], ["headline", "Headline", draft?.headline],
    ["school", "School", draft?.school], ["grade", "Grade", draft?.grade],
    ["skills", "Skills (comma-separated)", draft?.skills.join(", ")],
    ["subjects", "Subjects (comma-separated)", draft?.subjects.join(", ")],
  ] as const;
  const areas = [
    ["research", "Research", draft?.research], ["projects", "Projects", draft?.projects],
    ["links", "Links", draft?.links],
  ] as const;

  return (
    <main className="panel">
      <header className="row">
        <h1>My profile draft</h1>
        <form action={signOut}><button className="secondary">Sign out</button></form>
      </header>
      <p>Changes you save here stay private until you publish them.</p>
      {notice === "saved" && <p role="status">Draft saved.</p>}
      {notice === "invalid-link" && <p role="alert">Use a full http:// or https:// address for each link. Your edits were not saved.</p>}
      <form action={saveDraft}>
        {fields.map(([name, label, value]) => (
          <label key={name}>{label}<input name={name} defaultValue={value ?? ""} /></label>
        ))}
        {areas.map(([name, label, value]) => (
          <label key={name}>{label} (one per line)<textarea name={name} rows={3} defaultValue={lines(value)} /></label>
        ))}
        <button>Save private draft</button>
      </form>
      <section aria-labelledby="publication-heading">
        <h2 id="publication-heading" className="text-xl font-semibold">Public directory</h2>
        {notice && notices[notice] && <p role="status">{notices[notice]}</p>}
        <form action={updateConsent} className="my-4">
          <label style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
            <input type="checkbox" name="consent" defaultChecked={directoryConsent} style={{ width: "auto" }} />
            Show my profile in the Buildemics public directory.
          </label>
          <button className="secondary">Save consent</button>
        </form>
        {directoryConsent && (
          <form action={publishProfile}>
            <p>Publishing copies your last saved draft to your public profile.</p>
            <button>{publishedProfile ? "Publish updated draft" : "Publish profile"}</button>
          </form>
        )}
        {directoryConsent && publishedProfile && (
          <p className="mt-4"><Link href={`/students/${publishedProfile.slug}`}>View public profile</Link></p>
        )}
      </section>
    </main>
  );
}
