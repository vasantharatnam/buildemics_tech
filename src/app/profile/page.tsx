export const instant = false;

import { requireAuthUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { signOut } from "../login/actions";
import { saveDraft } from "./actions";

function lines(value: unknown) {
  return Array.isArray(value) ? value.filter(item => typeof item === "string").join("\n") : "";
}

export default async function ProfilePage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const authUserId = await requireAuthUserId();
  const { draft } = await prisma.student.findUniqueOrThrow({
    where: { authUserId }, select: { draft: true },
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
      <p>Only you can see this draft.</p>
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
    </main>
  );
}
