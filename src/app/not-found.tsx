import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-6xl font-bold italic text-lime">404</h1>
      <p className="mt-2 text-muted">Deze pagina bestaat niet.</p>
      <Link href="/" className="btn-primary mt-6">
        Naar home
      </Link>
    </main>
  );
}
