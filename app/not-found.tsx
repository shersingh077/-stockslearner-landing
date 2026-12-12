import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1220] px-5 text-center text-[#E6ECF5]">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-[#93A1B8]">404</p>
        <h1 className="mt-3 text-4xl font-extrabold">Page not found</h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-[#93A1B8]">The page may have moved or is not available.</p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#16C784] px-5 py-3 font-bold text-[#0B1220]">Back to home</Link>
      </div>
    </main>
  );
}
