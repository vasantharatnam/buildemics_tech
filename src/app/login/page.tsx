export const instant = false;

import Link from "next/link";
import { signIn, signUp } from "./actions";

const messages: Record<string, string> = {
  invalid: "Enter a valid email and a password of 12–128 characters.",
  incorrect: "The email or password is incorrect.",
  duplicate: "Could not create the account. Try signing in.",
};

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ mode?: string; notice?: string }>;
}) {
  const { mode, notice } = await searchParams;
  const signup = mode === "signup";
  const title = signup ? "Create an account" : "Sign in";

  return (
    <main className="panel narrow">
      <h1>{title}</h1>
      {notice && messages[notice] && <p role="alert">{messages[notice]}</p>}
      <form action={signup ? signUp : signIn}>
        <label>Email address<input type="email" name="email" autoComplete="username" maxLength={254} required /></label>
        <label>{signup ? "Password (12–128 characters)" : "Password"}
          <input type="password" name="password" autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 12 : undefined} maxLength={128} required />
        </label>
        <button>{title}</button>
      </form>
      <Link href={signup ? "/login" : "/login?mode=signup"}>
        {signup ? "Already have an account? Sign in" : "New here? Create an account"}
      </Link>
    </main>
  );
}
