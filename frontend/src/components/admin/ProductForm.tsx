"use client";

import { ArrowLeft, ImagePlus, Loader2, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  adminApi,
  errorText,
  fieldErrors,
  type AdminBrand,
  type AdminCategory,
  type AdminProduct,
  type AdminProductImage,
} from "@/lib/admin/api";
import { ACCEPT_IMAGES, ConfirmDelete, ImageInput, PageHeader, PendingFiles } from "./common";

const NO_BRAND = "none";

type FormState = {
  name: string;
  sku: string;
  slug: string;
  oem_number: string;
  category: string;
  brand: string;
  compatible_models: string;
  description: string;
  price: string;
  old_price: string;
  stock: string;
  is_active: boolean;
  is_featured: boolean;
};

function initial(p: AdminProduct | null): FormState {
  return {
    name: p?.name ?? "",
    sku: p?.sku ?? "",
    slug: p?.slug ?? "",
    oem_number: p?.oem_number ?? "",
    category: p ? String(p.category) : "",
    brand: p?.brand ? String(p.brand) : NO_BRAND,
    compatible_models: p?.compatible_models ?? "",
    description: p?.description ?? "",
    price: p ? String(Math.round(Number(p.price))) : "",
    old_price: p?.old_price ? String(Math.round(Number(p.old_price))) : "",
    stock: p ? String(p.stock) : "0",
    is_active: p?.is_active ?? true,
    is_featured: p?.is_featured ?? false,
  };
}

function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function ProductForm({ product }: { product: AdminProduct | null }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initial(product));
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [removeMain, setRemoveMain] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(product?.image ?? null);
  const [gallery, setGallery] = useState<AdminProductImage[]>(product?.images ?? []);
  const [pending, setPending] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [brandDialog, setBrandDialog] = useState(false);
  const galleryInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    adminApi<AdminCategory[]>("/categories/").then(setCategories).catch(() => {});
    adminApi<AdminBrand[]>("/brands/").then(setBrands).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.category) {
      setErrors({ category: "Ангилал сонгоно уу." });
      return;
    }
    setBusy(true);
    setErrors({});
    const fd = new FormData();
    for (const [k, v] of Object.entries(form)) {
      if (k === "brand") fd.set("brand", v === NO_BRAND ? "" : String(v));
      else fd.set(k, String(v));
    }
    if (mainFile) fd.set("image", mainFile);
    else if (removeMain) fd.set("remove_image", "true");
    pending.forEach((f) => fd.append("gallery", f));
    try {
      const saved = await adminApi<AdminProduct>(product ? `/products/${product.id}/` : "/products/", {
        method: product ? "PATCH" : "POST",
        body: fd,
      });
      toast.success(product ? "Бараа хадгалагдлаа" : "Бараа нэмэгдлээ");
      if (product) {
        setGallery(saved.images);
        setCurrentImage(saved.image);
        setPending([]);
        setMainFile(null);
        setRemoveMain(false);
        setForm(initial(saved));
      } else {
        // The "new" page may be kept alive for back navigation: leave it empty.
        setForm(initial(null));
        setPending([]);
        setMainFile(null);
        router.replace(`/admin/products/${saved.id}`);
      }
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function deleteImage(img: AdminProductImage) {
    if (!product) return;
    try {
      await adminApi(`/products/${product.id}/images/${img.id}/`, { method: "DELETE" });
      setGallery((g) => g.filter((x) => x.id !== img.id));
      toast.success("Зураг устгагдлаа");
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  async function deleteProduct() {
    if (!product) return;
    try {
      await adminApi(`/products/${product.id}/`, { method: "DELETE" });
      toast.success("Бараа устгагдлаа");
      router.replace("/admin/products");
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  return (
    <form onSubmit={submit}>
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Бараа
      </Link>
      <PageHeader
        title={product ? product.name : "Шинэ бараа"}
        description={product ? `Код: ${product.sku}` : "Сэлбэгийн мэдээллийг бөглөнө үү"}
        actions={
          <>
            {product && (
              <>
                <Button variant="outline" asChild>
                  <Link href={`/products/${product.slug}`} target="_blank">
                    Дэлгүүрт харах
                  </Link>
                </Button>
                <ConfirmDelete
                  title="Энэ барааг устгах уу?"
                  onConfirm={deleteProduct}
                  trigger={
                    <Button type="button" variant="outline" className="text-destructive hover:text-destructive">
                      Устгах
                    </Button>
                  }
                />
              </>
            )}
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Хадгалах
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Үндсэн мэдээлэл</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Нэр" error={errors.name}>
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
                </Field>
              </div>
              <Field label="Барааны код (SKU)" error={errors.sku}>
                <Input value={form.sku} onChange={(e) => set("sku", e.target.value)} required />
              </Field>
              <Field label="OEM / каталогийн дугаар" error={errors.oem_number}>
                <Input value={form.oem_number} onChange={(e) => set("oem_number", e.target.value)} />
              </Field>
              <Field label="Ангилал" error={errors.category}>
                <Select value={form.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Сонгох" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Брэнд / үйлдвэрлэгч" error={errors.brand}>
                <div className="flex gap-2">
                  <Select value={form.brand} onValueChange={(v) => set("brand", v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_BRAND}>Сонгоогүй</SelectItem>
                      {brands.map((b) => (
                        <SelectItem key={b.id} value={String(b.id)}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="outline" size="icon" aria-label="Шинэ брэнд" onClick={() => setBrandDialog(true)}>
                    <Plus />
                  </Button>
                </div>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Тохирох машин / загвар" hint="Жишээ: Хово A7, Sinotruk 371" error={errors.compatible_models}>
                  <Input value={form.compatible_models} onChange={(e) => set("compatible_models", e.target.value)} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Тайлбар" error={errors.description}>
                  <Textarea rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Нэмэлт зургууд</CardTitle>
              <CardDescription>Олон зураг зэрэг сонгож болно. Хадгалах үед хуулагдана.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {gallery.map((img) => (
                  <div key={img.id} className="group relative aspect-square overflow-hidden rounded-md border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.image} alt="" className="size-full object-cover" />
                    <ConfirmDelete
                      title="Энэ зургийг устгах уу?"
                      onConfirm={() => deleteImage(img)}
                      trigger={
                        <button
                          type="button"
                          aria-label="Устгах"
                          className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                        >
                          <X className="size-3" />
                        </button>
                      }
                    />
                  </div>
                ))}
                <PendingFiles files={pending} onRemove={(i) => setPending((p) => p.filter((_, j) => j !== i))} />
                <button
                  type="button"
                  onClick={() => galleryInput.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
                    setPending((p) => [...p, ...files]);
                  }}
                  className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed text-xs text-muted-foreground hover:bg-muted"
                >
                  <ImagePlus className="size-5" />
                  Зураг нэмэх
                </button>
              </div>
              <input
                ref={galleryInput}
                type="file"
                multiple
                accept={ACCEPT_IMAGES}
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  setPending((p) => [...p, ...files]);
                  e.target.value = "";
                }}
              />
              {errors.image && <p className="mt-2 text-xs text-destructive">{errors.image}</p>}
            </CardContent>
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Үндсэн зураг</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageInput
                current={currentImage}
                file={mainFile}
                removed={removeMain}
                onFile={(f) => {
                  setMainFile(f);
                  setRemoveMain(false);
                }}
                onRemove={() => setRemoveMain(true)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Үнэ ба үлдэгдэл</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Field label="Үнэ (₮)" error={errors.price}>
                <Input type="number" min={0} step={1} value={form.price} onChange={(e) => set("price", e.target.value)} required />
              </Field>
              <Field label="Хуучин үнэ (₮)" hint="Хямдралтай үед бөглөнө" error={errors.old_price}>
                <Input type="number" min={0} step={1} value={form.old_price} onChange={(e) => set("old_price", e.target.value)} />
              </Field>
              <Field label="Үлдэгдэл (ширхэг)" error={errors.stock}>
                <Input type="number" min={0} step={1} value={form.stock} onChange={(e) => set("stock", e.target.value)} required />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Тохиргоо</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <label className="flex items-center justify-between gap-3 text-sm">
                Дэлгүүрт харагдана
                <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm">
                Нүүр хуудсанд онцлох
                <Switch checked={form.is_featured} onCheckedChange={(v) => set("is_featured", v)} />
              </label>
              <Field label="URL нэр (латин)" hint="Хоосон орхивол нэрээс автоматаар үүснэ" error={errors.slug}>
                <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} />
              </Field>
            </CardContent>
          </Card>
        </div>
      </div>

      <BrandDialog
        open={brandDialog}
        onClose={() => setBrandDialog(false)}
        onCreated={(b) => {
          setBrands((list) => [...list, b].sort((x, y) => x.name.localeCompare(y.name)));
          set("brand", String(b.id));
          setBrandDialog(false);
        }}
      />
    </form>
  );
}

function BrandDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (b: AdminBrand) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      const b = await adminApi<AdminBrand>("/brands/", { body: { name } });
      setName("");
      onCreated(b);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Шинэ брэнд</DialogTitle>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="brand-name">Нэр</Label>
          <Input
            id="brand-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (name.trim()) create();
              }
            }}
            placeholder="Sinotruk"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Болих
          </Button>
          <Button type="button" disabled={busy || !name.trim()} onClick={create}>
            {busy && <Loader2 className="animate-spin" />}
            Нэмэх
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
