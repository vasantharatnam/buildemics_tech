"use server";

import { redirect } from "next/navigation";
import { requireAuthUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

function list(value: string, delimiter: string) {
  return [...new Set(value.split(delimiter).map(item => item.trim()).filter(Boolean))];
}

export async function saveDraft(form: FormData) {
  const authUserId = await requireAuthUserId();
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const links = list(field("links"), "\n");

  if (links.some(link => !URL.canParse(link) || !["http:", "https:"].includes(new URL(link).protocol))) {
    redirect("/profile?notice=invalid-link");
  }

  const data = {
    name: field("name"), headline: field("headline"), school: field("school") || null,
    grade: field("grade") || null, skills: list(field("skills"), ","),
    subjects: list(field("subjects"), ","), research: list(field("research"), "\n"),
    projects: list(field("projects"), "\n"), links,
  };
  const student = await prisma.student.findUniqueOrThrow({
    where: { authUserId }, select: { id: true },
  });
  await prisma.profileDraft.upsert({
    where: { studentId: student.id }, create: { studentId: student.id, ...data }, update: data,
  });
  redirect("/profile?notice=saved");
}
