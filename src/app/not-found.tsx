import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">
        The requested page does not exist.
      </p>
      <Link className="underline underline-offset-4" href="/">
        Return to Bugtrack
      </Link>
    </main>
  );
}
