import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">404 – पेज नहीं मिला (Page not found)</h1>
      <Link href="/" className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-white">
        Today IPO
      </Link>
    </div>
  );
}
