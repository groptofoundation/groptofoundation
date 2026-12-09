"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";

export default function WebsiteImageInput({
  id, value, disabled, required, onChange,
}: {
  id: string;
  value: string;
  disabled: boolean;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function upload(file: File) {
    const controller = new AbortController();
    request.current = controller;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: data, signal: controller.signal });
      const result = await response.json();
      if (!response.ok || result.type !== "image" || typeof result.url !== "string") {
        throw new Error(result.error || "Choose a supported image file.");
      }
      if (!controller.signal.aborted) onChange(result.url);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      if (!controller.signal.aborted) setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input id={id} type="text" value={value} required={required} disabled={disabled || uploading} maxLength={12000} onChange={(event) => onChange(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold focus-within:ring-2 focus-within:ring-brand-500">
          <Upload className="h-4 w-4" aria-hidden="true" />
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.gif"
            className="sr-only"
            disabled={disabled || uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
