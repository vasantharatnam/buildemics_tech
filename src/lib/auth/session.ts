import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const cookieName = "buildemics_session";
const issuer = "buildemics";
const audience = "buildemics-web";
const sessionSeconds = 60 * 60 * 24 * 7;

function signingKey() {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }

  return new TextEncoder().encode(secret);
}

export async function startSession(student: {
  id: string;
  authUserId: string;
}) {
  const key = signingKey();
  const expiresAt = new Date(Date.now() + sessionSeconds * 1000);

  const session = await prisma.authSession.create({
    data: { studentId: student.id, expiresAt },
  });

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(student.authUserId)
    .setJti(session.id)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(key);

  const jar = await cookies();
  jar.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

async function readToken() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;

  const key = signingKey();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer,
      audience,
      requiredClaims: ["sub", "jti", "exp"],
    });

    if (typeof payload.sub !== "string" || typeof payload.jti !== "string") {
      return null;
    }

    return { authUserId: payload.sub, sessionId: payload.jti };
  } catch {
    return null;
  }
}

export async function requireAuthUserId() {
  const token = await readToken();
  if (!token) redirect("/login");

  const session = await prisma.authSession.findFirst({
    where: {
      id: token.sessionId,
      expiresAt: { gt: new Date() },
      student: { authUserId: token.authUserId },
    },
    select: { id: true },
  });

  if (!session) redirect("/login");
  return token.authUserId;
}

export async function endSession() {
  const token = await readToken();

  if (token) {
    await prisma.authSession.deleteMany({
      where: {
        id: token.sessionId,
        student: { authUserId: token.authUserId },
      },
    });
  }

  const jar = await cookies();
  jar.delete(cookieName);
}