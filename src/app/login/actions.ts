"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { startSession, endSession } from "@/lib/auth/session";

function credentials(form: FormData) {
  return {
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: String(form.get("password") ?? ""),
  };
}

export async function signUp(form: FormData) {
  const { email, password } = credentials(form);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length < 12 || password.length > 128) {
    redirect("/login?mode=signup&notice=invalid");
  }

  const passwordHash = await hashPassword(password);
  const student = await prisma.student.create({
    data: { authUserId: randomUUID(), credential: { create: { email, passwordHash } } },
    select: { id: true, authUserId: true },
  }).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect("/login?mode=signup&notice=duplicate");
    }
    throw error;
  });

  await startSession(student);
  redirect("/profile");
}

export async function signIn(form: FormData) {
  const { email, password } = credentials(form);
  if (!email || email.length > 254 || !password || password.length > 128) {
    redirect("/login?notice=incorrect");
  }

  const credential = await prisma.passwordCredential.findUnique({
    where: { email },
    include: { student: { select: { id: true, authUserId: true } } },
  });
  if (!credential || !(await verifyPassword(password, credential.passwordHash))) {
    redirect("/login?notice=incorrect");
  }
  await startSession(credential.student);
  redirect("/profile");
}

export async function signOut() {
  await endSession();
  redirect("/login");
}
