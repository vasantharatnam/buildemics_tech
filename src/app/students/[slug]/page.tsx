import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const instant = false;

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="list-disc pl-6">{items.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
  );
}

export default async function PublicProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await prisma.publishedProfile.findFirst({
    where: { slug, student: { directoryConsent: true } },
    select: {
      name: true, headline: true, school: true, grade: true, skills: true, subjects: true,
      research: true, projects: true, links: true, student: { select: { isBuildemicsResearcher: true } },
    },
  });
  if (!profile) notFound();

  const links = strings(profile.links).filter(link =>
    URL.canParse(link) && ["http:", "https:"].includes(new URL(link).protocol)
  );

  return (
    <main className="panel">
      <header>
        {profile.student.isBuildemicsResearcher && <p className="font-semibold text-[#5C1FD0]">Buildemics Researcher</p>}
        <h1>{profile.name}</h1>
        <p>{profile.headline}</p>
        <p>{[profile.school, profile.grade].filter(Boolean).join(" · ")}</p>
      </header>
      <ListSection title="Skills" items={profile.skills} />
      <ListSection title="Subjects" items={profile.subjects} />
      <ListSection title="Research" items={strings(profile.research)} />
      <ListSection title="Projects" items={strings(profile.projects)} />
      {links.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">Links</h2>
          <ul className="list-disc pl-6">
            {links.map(link => <li key={link} className="break-words"><a href={link} rel="ugc nofollow">{link}</a></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
