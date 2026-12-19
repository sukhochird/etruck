"use client";

import { Loader2, Pencil, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDelete, ImageInput, PageHeader, Thumb } from "@/components/admin/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { adminApi, errorText, fieldErrors, type AdminCategory } from "@/lib/admin/api";

type FormState = {
  name: string;
  slug: string;
  description: string;
  sort_order: string;
  is_active: boolean;
  file: File | null;
  removeImage: boolean;
};

const EMPTY: FormState = { name: "", slug: "", description: "", sort_order: "0", is_active: true, file: null, removeImage: false };

export default function CategoriesPage() {
  const [items, setItems] = useState<AdminCategory[] | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminCategory | "new" | null>(null);

  const load = useCallback(() => {
    adminApi<AdminCategory[]>("/categories/")
      .then(setItems)
      .catch((e) => toast.error(errorText(e)));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.includes(q));
  }, [items, query]);

  async function remove(c: AdminCategory) {
    try {
      await adminApi(`/categories/${c.id}/`, { method: "DELETE" });
      toast.success("Ангилал устгагдлаа");
      load();
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  return (
    <>
      <PageHeader
        title="Ангилал"
        description="Дэлгүүрийн цэсэнд харагдах ангиллууд. Эрэмбэ бага нь эхэнд харагдана."
        actions={
          <Button onClick={() => setEditing("new")} disabled={items === null}>
            <Plus /> Ангилал нэмэх
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="border-b p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Хайх..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-8" />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16 pl-4">Эрэмбэ</TableHead>
              <TableHead>Нэр</TableHead>
              <TableHead className="hidden md:table-cell">URL нэр</TableHead>
              <TableHead className="text-right">Бараа</TableHead>
              <TableHead>Төлөв</TableHead>
              <TableHead className="w-24 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items === null && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            )}
            {shown.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="pl-4 tabular-nums text-muted-foreground">{c.sort_order}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Thumb src={c.image} alt={c.name} />
                    <span className="font-medium">{c.name}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{c.slug}</TableCell>
                <TableCell className="text-right tabular-nums">{c.product_count}</TableCell>
                <TableCell>
                  {c.is_active ? (
                    <Badge className="border-transparent bg-emerald-100 text-emerald-800">Идэвхтэй</Badge>
                  ) : (
                    <Badge variant="secondary">Нуусан</Badge>
                  )}
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex justify-end">
                    <Button variant="ghost" size="icon" aria-label="Засах" onClick={() => setEditing(c)}>
                      <Pencil />
                    </Button>
                    <ConfirmDelete
                      title={`"${c.name}" ангиллыг устгах уу?`}
                      description={c.product_count ? "Энэ ангилалд бараа байгаа тул устгах боломжгүй. Нуух бол засаад идэвхгүй болгоно уу." : undefined}
                      onConfirm={() => remove(c)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {items && shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Ангилал олдсонгүй.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <CategoryDialog
        key={editing === "new" ? "new" : editing?.id ?? "none"}
        category={editing}
        nextOrder={(items ?? []).reduce((m, c) => Math.max(m, c.sort_order), 0) + 1}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    </>
  );
}

function CategoryDialog({
  category,
  nextOrder,
  onClose,
  onSaved,
}: {
  category: AdminCategory | "new" | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = category && category !== "new" ? category : null;
  const [form, setForm] = useState<FormState>(() =>
    existing
      ? {
          name: existing.name,
          slug: existing.slug,
          description: existing.description,
          sort_order: String(existing.sort_order),
          is_active: existing.is_active,
          file: null,
          removeImage: false,
        }
      : { ...EMPTY, sort_order: String(nextOrder) },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const fd = new FormData();
    fd.set("name", form.name);
    fd.set("slug", form.slug);
    fd.set("description", form.description);
    fd.set("sort_order", form.sort_order || "0");
    fd.set("is_active", String(form.is_active));
    if (form.file) fd.set("image", form.file);
    else if (form.removeImage) fd.set("remove_image", "true");
    try {
      await adminApi(existing ? `/categories/${existing.id}/` : "/categories/", {
        method: existing ? "PATCH" : "POST",
        body: fd,
      });
      toast.success(existing ? "Ангилал хадгалагдлаа" : "Ангилал нэмэгдлээ");
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={category !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{existing ? "Ангилал засах" : "Шинэ ангилал"}</DialogTitle>
          <DialogDescription>URL нэрийг хоосон орхивол нэрээс автоматаар үүснэ.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-[180px_1fr]">
          <div className="grid content-start gap-2">
            <Label>Зураг</Label>
            <ImageInput
              current={existing?.image ?? null}
              file={form.file}
              removed={form.removeImage}
              onFile={(f) => setForm((s) => ({ ...s, file: f, removeImage: false }))}
              onRemove={() => set("removeImage", true)}
            />
            {errors.image && <p className="text-xs text-destructive">{errors.image}</p>}
          </div>
          <div className="grid content-start gap-4">
            <div className="grid gap-2">
              <Label htmlFor="c-name">Нэр</Label>
              <Input id="c-name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <div className="grid gap-2">
                <Label htmlFor="c-slug">URL нэр (латин)</Label>
                <Input id="c-slug" value={form.slug} placeholder="howo" onChange={(e) => set("slug", e.target.value)} />
                {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-order">Эрэмбэ</Label>
                <Input id="c-order" type="number" min={0} value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-desc">Тайлбар</Label>
              <Textarea id="c-desc" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} />
              Дэлгүүрт харагдана
            </label>
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Болих
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Хадгалах
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
