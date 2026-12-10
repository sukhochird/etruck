import { Search } from "lucide-react";
import Form from "next/form";

export default function SearchBox({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form action="/products" className="flex">
      <input
        name="q"
        defaultValue={defaultValue}
        placeholder="Сэлбэгийн нэр, код, OEM дугаар, машины загвараар хайх..."
        className="w-full rounded-l-md border-0 bg-white px-4 py-2.5 text-ink placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-safety"
      />
      <button className="flex items-center gap-2 rounded-r-md bg-safety px-5 font-semibold text-ink hover:bg-safety-dark"><Search className="h-5 w-5" aria-hidden /><span className="hidden sm:inline">Хайх</span></button>
    </Form>
  );
}
