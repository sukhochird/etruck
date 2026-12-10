import Link from "next/link";

export default function Pagination({
  page, count, pageSize = 24, basePath, params = {},
}: {
  page: number; count: number; pageSize?: number; basePath: string; params?: Record<string, string>;
}) {
  const pages = Math.ceil(count / pageSize);
  if (pages <= 1) return null;
  const href = (p: number) => `${basePath}?${new URLSearchParams({ ...params, page: String(p) })}`;
  return (
    <div className="mt-8 flex justify-center gap-2">
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          className={`rounded-md px-3 py-1.5 ${p === page ? "bg-ink text-white" : "bg-white hover:bg-gray-100"}`}
        >
          {p}
        </Link>
      ))}
    </div>
  );
}
