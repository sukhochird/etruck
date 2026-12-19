/**
 * Demo data used when NEXT_PUBLIC_API_URL is not set (e.g. the Vercel preview before
 * the Django backend is deployed). Mirrors the backend's API shapes.
 */
import { CATEGORY_PHOTOS, PRODUCT_PHOTOS } from "./photos";
import type { Brand, Category, Order, Paginated, PaymentInfo, Product, ProductDetail } from "./api";

const CATEGORIES: [string, string][] = [
  ["Хово сэлбэг", "howo"],
  ["Норд сэлбэг", "nord"],
  ["Потон сэлбэг", "foton"],
  ["Чиргүүлийн сэлбэг", "chirguul"],
  ["Экскаватор сэлбэг", "excavator"],
  ["Грейдэр сэлбэг", "grader"],
  ["Ковш сэлбэг", "kovsh"],
  ["Индүү сэлбэг", "roller"],
  ["Бульдозер сэлбэг", "bulldozer"],
  ["Хөдөлгүүрийн сэлбэг", "engine"],
  ["Дугуй", "tires"],
  ["Аккумлятор", "battery"],
  ["Тос, тослох материал", "oil-lubricants"],
  ["Бүх төрлийн шүүр", "filters"],
  ["Гоёл чимэглэл", "accessories"],
];

// [category, brand, name, sku, oem, compatible, price, old_price, stock]
type Row = [string, string, string, string, string, string, number, number | null, number];
const ROWS: Row[] = [
  ["howo", "Sinotruk", "Хово тоормосны колодк", "HW-BRK-001", "WG9100443050", "Хово A7, Хово 371", 85000, 95000, 40],
  ["howo", "Sinotruk", "Хово шүүрч авалтын диск 430мм", "HW-CLT-430", "WG9725160390", "Хово 336/371", 320000, null, 12],
  ["howo", "Sinotruk", "Хово кабины амортизатор", "HW-CAB-210", "WG1642430283", "Хово A7", 98000, null, 18],
  ["nord", "Nord", "Норд толгойн гэрэл (баруун)", "ND-HL-R01", "", "Норд 2015+", 210000, null, 6],
  ["foton", "Foton", "Потон усны помп", "FT-WP-110", "1110913900001", "Потон Auman", 145000, 160000, 9],
  ["chirguul", "BPW", "Чиргүүлийн тэнхлэгийн подшипник", "CH-BRG-330", "33118", "BPW, Fuwa тэнхлэг", 76000, null, 24],
  ["excavator", "Komatsu", "Экскаваторын ковшны шүд", "EX-TTH-200", "205-70-19570", "Komatsu PC200", 38000, null, 120],
  ["excavator", "Hyundai", "Гидравлик насосны жийргэвчний иж бүрдэл", "EX-SEAL-220", "XJBN-00938", "Hyundai R220LC-9", 185000, null, 7],
  ["grader", "XCMG", "Грейдэрийн хутга 7 нүхтэй", "GR-BLD-07", "5D9553", "XCMG GR165, CAT 140", 230000, null, 10],
  ["kovsh", "", "Ковшны зүсэгч ир 2.2м", "KV-EDG-22", "", "Бүх төрлийн ковш", 410000, 450000, 5],
  ["roller", "XCMG", "Индүүний вибраторын подшипник", "RL-VBR-140", "NJ2326", "XCMG XS143", 265000, null, 8],
  ["bulldozer", "Shantui", "Бульдозерын гинжний холбоос", "BD-TRK-16", "16Y-40-09000", "Shantui SD16", 540000, null, 4],
  ["engine", "Weichai", "Weichai WD615 поршений иж бүрдэл", "EN-PST-615", "61500030009", "Weichai WD615", 680000, null, 4],
  ["engine", "Cummins", "Cummins турбо компрессор", "EN-TRB-6CT", "3539697", "Cummins 6CT8.3", 1450000, 1600000, 3],
  ["tires", "Triangle", "Дугуй 12.00R20 Triangle", "TR-1200R20", "", "Хово, Shacman", 890000, 950000, 30],
  ["tires", "Advance", "Дугуй 315/80R22.5 Advance", "TR-31580", "", "Хово, Потон", 760000, null, 22],
  ["battery", "", "Аккумлятор 12V 200Ah", "BT-200AH", "", "Бүх төрлийн ачааны машин", 560000, null, 15],
  ["oil-lubricants", "", "Дизель хөдөлгүүрийн тос 15W-40", "OL-RIM-20", "", "Дизель хөдөлгүүр", 245000, null, 50],
  ["oil-lubricants", "Mobil", "Mobilgrease XHP 222 тосолгооны өөх 18кг", "OL-XHP-18", "", "Холхивч, хөдлөх эд анги", 320000, null, 14],
  ["filters", "Fleetguard", "Түлшний шүүр FS1000", "FL-FS1000", "FS1000", "Cummins, Хово", 42000, null, 80],
  ["filters", "Weichai", "Тосны шүүр 61000070005", "FL-OIL-005", "61000070005", "Weichai WD615", 18000, null, 0],
  ["filters", "Donaldson", "Агаарын шүүр K2841", "FL-AIR-2841", "P532966", "Хово, Shacman", 68000, null, 35],
  ["accessories", "", "Кабины LED гэрэл (хос)", "AC-LED-02", "", "Бүх төрөл", 65000, null, 25],
  ["accessories", "", "Хромон радиаторын сараалж", "AC-CHR-01", "", "Хово A7, Shacman X3000", 180000, null, 11],
];

const catName = Object.fromEntries(CATEGORIES.map(([n, s]) => [s, n]));

const PRODUCTS: ProductDetail[] = ROWS.map(([cat, brand, name, sku, oem, models, price, old, stock], i) => ({
  id: i + 1,
  name,
  slug: sku.toLowerCase(),
  sku,
  oem_number: oem,
  category: cat,
  category_name: catName[cat],
  brand: brand || null,
  price: String(price),
  old_price: old ? String(old) : null,
  stock,
  in_stock: stock > 0,
  image: PRODUCT_PHOTOS[sku] ?? null,
  compatible_models: models,
  description: `${name}. Тохирох: ${models}.`,
  // Demo gallery: the product photo plus its category photo.
  images: CATEGORY_PHOTOS[cat] ? [{ id: i * 10 + 1, image: CATEGORY_PHOTOS[cat] }] : [],
  // newest first by id
  _featured: i % 3 === 0,
})) as unknown as ProductDetail[];

const PAYMENT_INFO: PaymentInfo = {
  methods: [
    { code: "qpay", label: "QPay" },
    { code: "bank_transfer", label: "Дансаар шилжүүлэх" },
  ],
  qpay_configured: false,
  bank: { bank: "Хаан банк", account_number: "0000000000", account_name: "Etruck ХХК" },
};

const PAGE_SIZE = 24;

const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

const BRANDS: Brand[] = [...new Set(PRODUCTS.map((p) => p.brand).filter(Boolean) as string[])]
  .sort()
  .map((name, i) => ({ id: i + 1, name, slug: slugify(name) }));

function listProducts(params: URLSearchParams): Paginated<Product> {
  let items = PRODUCTS.slice().reverse();
  const cat = params.get("category");
  if (cat) items = items.filter((p) => p.category === cat);
  if (params.get("featured") === "true") items = items.filter((p) => (p as unknown as { _featured: boolean })._featured);
  const q = params.get("search")?.toLowerCase();
  const brand = params.get("brand");
  if (brand) items = items.filter((p) => p.brand && slugify(p.brand) === brand);
  const min = Number(params.get("min_price") || 0);
  const max = Number(params.get("max_price") || 0);
  if (min) items = items.filter((p) => Number(p.price) >= min);
  if (max) items = items.filter((p) => Number(p.price) <= max);
  const inStock = params.get("in_stock");
  if (inStock === "true") items = items.filter((p) => p.stock > 0);
  if (inStock === "false") items = items.filter((p) => p.stock === 0);
  if (q) {
    items = items.filter((p) =>
      [p.name, p.sku, p.oem_number, p.compatible_models, p.brand ?? "", p.category_name].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }
  const ordering = params.get("ordering");
  if (ordering === "price") items.sort((a, b) => Number(a.price) - Number(b.price));
  if (ordering === "-price") items.sort((a, b) => Number(b.price) - Number(a.price));
  if (ordering === "name") items.sort((a, b) => a.name.localeCompare(b.name));
  const page = Number(params.get("page") ?? 1) || 1;
  return {
    count: items.length,
    next: null,
    previous: null,
    results: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}

const ORDERS_KEY = "etruck-demo-orders";

function loadOrders(): Record<string, Order> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function createOrder(body: Record<string, unknown>): Order {
  const items = (body.items as { product: string; quantity: number }[]).map((i) => {
    const p = PRODUCTS.find((x) => x.slug === i.product)!;
    return {
      product_slug: p.slug,
      product_name: p.name,
      sku: p.sku,
      unit_price: p.price,
      quantity: i.quantity,
      line_total: String(Number(p.price) * i.quantity),
    };
  });
  const total = String(items.reduce((n, i) => n + Number(i.line_total), 0));
  const orders = loadOrders();
  const number = `DEMO${String(Object.keys(orders).length + 1).padStart(4, "0")}`;
  const order: Order = {
    number,
    token: crypto.randomUUID(),
    customer_name: String(body.customer_name ?? ""),
    phone: String(body.phone ?? ""),
    email: String(body.email ?? ""),
    city: String(body.city ?? ""),
    address: String(body.address ?? ""),
    note: String(body.note ?? ""),
    payment_method: body.payment_method as Order["payment_method"],
    payment_method_display: body.payment_method === "qpay" ? "QPay" : "Дансаар шилжүүлэх",
    status: "new",
    status_display: "Шинэ",
    payment_status: "pending",
    payment_status_display: "Төлөгдөөгүй",
    subtotal: total,
    delivery_fee: "0",
    total,
    items,
    qpay_qr_text: "",
    qpay_qr_image: "",
    qpay_urls: [],
    bank: body.payment_method === "bank_transfer" ? { ...PAYMENT_INFO.bank, reference: number } : undefined,
    created_at: new Date().toISOString(),
  };
  orders[order.token] = order;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return order;
}

export class MockNotFound extends Error {}

export function mockApi(path: string, init?: RequestInit): unknown {
  const url = new URL(path, "http://mock");
  const parts = url.pathname.split("/").filter(Boolean);
  const method = init?.method ?? "GET";

  if (parts[0] === "categories") {
    const cats: Category[] = CATEGORIES.map(([name, slug], i) => ({
      id: i + 1,
      name,
      slug,
      description: "",
      image: CATEGORY_PHOTOS[slug] ?? null,
      product_count: PRODUCTS.filter((p) => p.category === slug).length,
    }));
    if (parts[1]) {
      const c = cats.find((x) => x.slug === parts[1]);
      if (!c) throw new MockNotFound();
      return c;
    }
    return cats;
  }
  if (parts[0] === "products") {
    if (parts[1]) {
      const p = PRODUCTS.find((x) => x.slug === parts[1]);
      if (!p) throw new MockNotFound();
      return p;
    }
    return listProducts(url.searchParams);
  }
  if (parts[0] === "brands") return BRANDS;
  if (parts[0] === "payment-info") return PAYMENT_INFO;
  if (parts[0] === "orders") {
    if (!parts[1] && method === "POST") return createOrder(JSON.parse(String(init?.body ?? "{}")));
    const order = loadOrders()[parts[1]];
    if (!order) throw new MockNotFound();
    return order;
  }
  throw new MockNotFound();
}
