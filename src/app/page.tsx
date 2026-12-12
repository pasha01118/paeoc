import Link from "next/link";

const destinations = [
  { href: "/work", title: "Work board", detail: "Capture work, track progress, and archive completed items." },
  { href: "/repository", title: "GitHub activity", detail: "Read pull requests, workflow runs, and deployment records from your configured repository." },
  { href: "/missions", title: "AI missions", detail: "Draft a release summary from your notes and revisit saved runs." },
];

export default function Page() {
  return <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-8">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-3xl font-semibold">PAEOC workspace</h1><p className="mt-2 text-stext">Organize work and review your engineering activity.</p></div>
      <Link className="inline-flex min-h-12 items-center rounded-lg border border-bdr px-4 text-violet" href="/login">Sign in or manage account</Link>
    </header>
    <div className="grid gap-4 md:grid-cols-3">
      {destinations.map(item => <Link key={item.href} href={item.href} className="block rounded-xl border border-bdr bg-surface p-5 hover:border-violet">
        <h2 className="text-lg font-semibold">{item.title}</h2>
        <p className="mt-2 text-sm text-stext">{item.detail}</p>
      </Link>)}
    </div>
  </main>;
}
