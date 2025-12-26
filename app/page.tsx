import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900 text-zinc-100 flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <h1 className="text-2xl font-semibold">Visual Auth</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Secure, memorable, three-level image password authentication.
        </p>

        <div className="mt-6 flex gap-3">
          <Link className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-zinc-950" href="/register">
            Register
          </Link>
          <Link className="rounded-2xl border border-white/10 bg-white/0 px-4 py-2 text-sm font-medium text-zinc-100 hover:bg-white/5" href="/login">
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}
