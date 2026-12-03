import Link from "next/link";

export default function Home() {
  return (
    <main className="panel">
      <h1>Student directory</h1>
      <p>Create a private draft of your research, projects, and skills.</p>
      <Link className="button" href="/profile">My profile</Link>
    </main>
  );
}
