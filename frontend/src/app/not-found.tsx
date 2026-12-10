import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-bold">404</h1>
      <p className="mt-2 text-gray-500">Хуудас олдсонгүй.</p>
      <Link href="/" className="mt-6 inline-block rounded-md bg-safety px-5 py-2.5 font-semibold">Нүүр хуудас</Link>
    </div>
  );
}
