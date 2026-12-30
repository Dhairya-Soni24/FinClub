import React, { useState } from "react";
import type { FormField } from "../types/cms";
import { uploadImageToCloudinary } from "../lib/cloudinary";
import { Loader2 } from "lucide-react";

export function DynamicFormRenderer({
  fields,
  values,
  onChange,
}: {
  fields: FormField[];
  values: Record<string, string | string[]>;
  onChange: (key: string, value: string | string[]) => void;
}) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const handleCheckbox = (id: string, option: string) => {
    const curr = Array.isArray(values[id]) ? (values[id] as string[]) : [];
    const next = curr.includes(option) ? curr.filter((x) => x !== option) : [...curr, option];
    onChange(id, next);
  };

  return (
    <div className="space-y-4">
      {fields.map((field) => {
        if (field.type === "section_title") {
          return (
            <div key={field.id} className="border-b border-slate-700/80 pt-3 pb-1">
              <h4 className="font-display text-base font-semibold text-[#F2D57E]">
                {field.label}
              </h4>
            </div>
          );
        }
        if (field.type === "description_block") {
          return (
            <p key={field.id} className="rounded-lg bg-slate-800/50 p-3 text-xs text-slate-300">
              {field.label}
            </p>
          );
        }

        const val = values[field.id] ?? (field.type === "checkbox" ? [] : "");

        return (
          <div key={field.id}>
            <label className="mb-1 block text-xs font-medium text-slate-200">
              {field.label} {field.required && <span className="text-red-400">*</span>}
            </label>

            {field.type === "long_text" ? (
              <textarea
                rows={3}
                className="input-base"
                required={field.required}
                placeholder={field.placeholder}
                value={String(val)}
                onChange={(e) => onChange(field.id, e.target.value)}
              />
            ) : field.type === "dropdown" ? (
              <select
                className="input-base"
                required={field.required}
                value={String(val)}
                onChange={(e) => onChange(field.id, e.target.value)}
              >
                <option value="">Select an option…</option>
                {(field.options || []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : field.type === "radio" ? (
              <div className="space-y-2 pt-1">
                {(field.options || []).map((opt) => (
                  <label key={opt} className="flex items-center gap-2 text-sm text-slate-200">
                    <input
                      type="radio"
                      name={field.id}
                      required={field.required}
                      checked={val === opt}
                      onChange={() => onChange(field.id, opt)}
                      className="accent-[#D4AF37]"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            ) : field.type === "checkbox" ? (
              <div className="space-y-2 pt-1">
                {(field.options || []).map((opt) => (
                  <label key={opt} className="flex items-center gap-2 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={Array.isArray(val) && val.includes(opt)}
                      onChange={() => handleCheckbox(field.id, opt)}
                      className="accent-[#D4AF37]"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            ) : field.type === "file" ? (
              <div className="space-y-1">
                <input
                  type="file"
                  className="input-base"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingId(field.id);
                    try {
                      const url = await uploadImageToCloudinary(f);
                      onChange(field.id, url);
                    } finally {
                      setUploadingId(null);
                    }
                  }}
                />
                {uploadingId === field.id && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader2 className="h-3 w-3 animate-spin" /> Uploading file…
                  </div>
                )}
                {val && typeof val === "string" && (
                  <div className="text-xs text-emerald-400">File attached ✓</div>
                )}
              </div>
            ) : (
              <input
                type={
                  field.type === "phone"
                    ? "tel"
                    : field.type === "short_text"
                      ? "text"
                      : field.type
                }
                className="input-base"
                required={field.required}
                placeholder={field.placeholder}
                value={String(val)}
                onChange={(e) => onChange(field.id, e.target.value)}
              />
            )}

            {field.help_text && (
              <p className="mt-1 text-[11px] text-slate-400">{field.help_text}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
