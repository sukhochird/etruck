import Form from "next/form";

const OPTIONS = [
  ["-created_at", "Шинэ нь эхэндээ"],
  ["price", "Үнэ: багаас их"],
  ["-price", "Үнэ: ихээс бага"],
  ["name", "Нэрээр"],
];

export default function SortSelect({ action, value, hidden = {} }: { action: string; value: string; hidden?: Record<string, string> }) {
  return (
    <Form action={action} className="flex items-center gap-2 text-sm">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <label className="flex items-center gap-2">
        <span className="text-gray-500">Эрэмбэ:</span>
        <select name="ordering" defaultValue={value} className="rounded-md border border-gray-300 bg-white px-2 py-1.5">
          {OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <button className="rounded-md bg-ink px-3 py-1.5 text-white">OK</button>
    </Form>
  );
}
