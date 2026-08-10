"use client";

import { useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from "react";
import { validateImageFile } from "@/lib/image/file-validation";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type ImageDropzoneProps = {
  onFileSelect: (file: File) => void;
  dictionary: Dictionary["upload"];
};

export function ImageDropzone({ onFileSelect, dictionary }: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function selectFile(file: File | undefined) {
    if (!file) return;

    const result = validateImageFile(file);
    if (result.status === "unsupported-type") {
      setError(dictionary.invalidType);
      return;
    }
    if (result.status === "too-large") {
      setError(dictionary.tooLarge);
      return;
    }

    setError(null);
    onFileSelect(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={dictionary.ariaLabel}
        aria-describedby={error ? "upload-formats upload-error" : "upload-formats"}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`group flex min-h-80 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 sm:min-h-96 ${
          isDragging ? "border-orange-500 bg-orange-50" : "border-zinc-300 bg-white hover:border-zinc-500 hover:bg-zinc-50"
        }`}
      >
        <div className={`mb-6 grid size-14 place-items-center rounded-xl border shadow-sm transition-colors ${isDragging ? "border-orange-300 bg-orange-100 text-orange-700" : "border-zinc-200 bg-white text-zinc-700 group-hover:border-zinc-300"}`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="size-6" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
          </svg>
        </div>
        <p className="text-xl font-semibold tracking-tight text-zinc-950">{isDragging ? dictionary.draggingTitle : dictionary.idleTitle}</p>
        <p className="mt-2 text-sm text-zinc-500"><span className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4">{dictionary.chooseFile}</span></p>
        <p id="upload-formats" className="mt-5 font-mono text-xs text-zinc-400">{dictionary.formats}</p>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={handleInputChange} className="sr-only" tabIndex={-1} />
      </div>
      {error && <p id="upload-error" role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
