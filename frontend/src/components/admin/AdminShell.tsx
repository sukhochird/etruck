"use client";

import { ExternalLink, FolderTree, LayoutDashboard, Loader2, LogOut, Menu, Package, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AuthProvider, useAuth } from "./AuthProvider";
import LoginForm from "./LoginForm";

const NAV = [
  { href: "/admin", label: "Хяналтын самбар", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Захиалга", icon: ShoppingCart },
  { href: "/admin/products", label: "Бараа", icon: Package },
  { href: "/admin/categories", label: "Ангилал", icon: FolderTree },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="grid gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2 px-3">
      <span className="font-display text-xl font-bold tracking-wide text-white">
        E<span className="text-safety">TRUCK</span>
      </span>
      <span className="rounded bg-safety px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink">Admin</span>
    </Link>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col gap-6 py-5">
      <Brand />
      <div className="flex-1 px-3">
        <NavLinks onNavigate={onNavigate} />
      </div>
      <div className="grid gap-1 border-t border-white/10 px-3 pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-4" />
          Дэлгүүр үзэх
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white/65 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" />
          Гарах{user ? ` (${user.username})` : ""}
        </button>
      </div>
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);

  if (!API_URL) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-muted-foreground">
        Backend API тохируулаагүй байна. NEXT_PUBLIC_API_URL-г тохируулсны дараа админ ажиллана.
      </div>
    );
  }
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }
  if (!user) return <LoginForm />;

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 bg-ink lg:block">
        <SidebarBody />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-ink px-4 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" aria-label="Цэс">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-none bg-ink p-0 [&>button]:text-white">
              <SheetHeader className="sr-only">
                <SheetTitle>Цэс</SheetTitle>
              </SheetHeader>
              <SidebarBody onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Brand />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root min-h-screen bg-muted/40 text-foreground">
      <AuthProvider>
        <Gate>{children}</Gate>
      </AuthProvider>
      <Toaster position="top-right" richColors />
    </div>
  );
}
