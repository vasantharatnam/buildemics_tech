"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { requireAuthUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

async function lockStudent(tx: Prisma.TransactionClient, authUserId: string) {
  // Serialize publication and withdrawal for this student across browser tabs.
  const [student] = await tx.$queryRaw<{ id: string; directoryConsent: boolean }[]>`
    SELECT "id", "directoryConsent" FROM "Student"
    WHERE "authUserId" = ${authUserId}::uuid FOR UPDATE
  `;
  if (!student) throw new Error("Student account could not be found.");
  return student;
}

export async function updateConsent(form: FormData) {
  const authUserId = await requireAuthUserId();
  const consent = form.get("consent") === "on";
  const id = await prisma.$transaction(async (tx) => {
    const student = await lockStudent(tx, authUserId);
    await tx.student.update({ where: { id: student.id }, data: { directoryConsent: consent } });
    if (!consent) {
      await tx.publishedProfile.deleteMany({ where: { studentId: student.id } });
    }
    return student.id;
  });

  revalidatePath("/profile");
  revalidatePath(`/students/${id}`);
  redirect(consent ? "/profile?notice=consent-on" : "/profile?notice=withdrawn");
}

export async function publishProfile() {
  const authUserId = await requireAuthUserId();
  const result = await prisma.$transaction(async (tx) => {
    const student = await lockStudent(tx, authUserId);
    if (!student.directoryConsent) return { notice: "consent-required" };
    const draft = await tx.profileDraft.findUnique({ where: { studentId: student.id } });
    if (!draft?.name.trim() || !draft.headline.trim()) return { notice: "draft-incomplete" };

    const snapshot = {
      name: draft.name, headline: draft.headline, school: draft.school, grade: draft.grade,
      skills: draft.skills, subjects: draft.subjects, research: draft.research ?? Prisma.JsonNull,
      projects: draft.projects ?? Prisma.JsonNull, links: draft.links ?? Prisma.JsonNull,
    };
    await tx.publishedProfile.upsert({
      where: { studentId: student.id },
      create: { studentId: student.id, slug: student.id, ...snapshot },
      update: snapshot,
    });
    return { notice: "published", slug: student.id };
  });

  if (result.slug) revalidatePath(`/students/${result.slug}`);
  revalidatePath("/profile");
  redirect(`/profile?notice=${result.notice}`);
}
