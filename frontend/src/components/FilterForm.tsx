"use client";

import { useRouter } from "next/navigation";

/**
 * Filter form: submits on any select/checkbox change and navigates to `action`
 * with only the non-empty fields, so URLs stay clean (no `brand=&min_price=`).
 */
export default function FilterForm({ action, className, children }: { action: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();

  function go(form: HTMLFormElement) {
    const qs = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (typeof v === "string" && v.trim()) qs.set(k, v.trim());
    const s = qs.toString();
    router.push(s ? `${action}?${s}` : action);
  }

  return (
    <form
      action={action}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        go(e.currentTarget);
      }}
      onChange={(e) => {
        const el = e.target as unknown as HTMLInputElement;
        if (el.type !== "number" && el.type !== "text") go(e.currentTarget);
      }}
    >
      {children}
    </form>
  );
}
