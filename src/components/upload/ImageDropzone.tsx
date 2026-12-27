"use client";

import { useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent, type MouseEvent } from "react";
import { buttonClass } from "@/components/ui/button";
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

  /** Moves the lit area of the grid by writing CSS variables, so pointer movement never re-renders. */
  function trackPointer(event: MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - box.top}px`);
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
        onDragOver={(event) => { event.preventDefault(); trackPointer(event); setIsDragging(true); }}
        onMouseMove={trackPointer}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`group relative flex min-h-80 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border px-6 py-14 text-center transition-colors duration-200 sm:min-h-96 ${
          isDragging ? "border-ember bg-ember-soft" : "border-edge bg-surface hover:border-ink"
        }`}
      >
        <span aria-hidden="true" className="pixel-grid absolute inset-0 bg-center [--cell:24px] [mask-image:radial-gradient(circle,transparent_25%,black)]" />
        <span
          aria-hidden="true"
          className={`pixel-grid absolute inset-0 bg-center transition-opacity duration-300 [--cell:24px] [--line:var(--ember)] [mask-image:radial-gradient(180px_circle_at_var(--pointer-x,50%)_var(--pointer-y,50%),black,transparent)] ${isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-70"}`}
        />
        <div className={`relative transition-transform duration-200 ${isDragging ? "scale-105" : ""}`}>
          <svg viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true" className={`mx-auto mb-6 size-12 text-ember transition-transform duration-200 ${isDragging ? "translate-y-1" : "group-hover:-translate-y-1"}`}>
            <path d="M7 2h2v9H7zM5 4h2v2H5zM9 4h2v2H9zM3 6h2v2H3zM11 6h2v2h-2zM2 13h12v2H2z" />
          </svg>
          <p className="font-display text-2xl font-semibold text-ink">{isDragging ? dictionary.draggingTitle : dictionary.idleTitle}</p>
          <p className={`mt-5 ${buttonClass("primary")}`}>{dictionary.chooseFile}</p>
          <p id="upload-formats" className="mt-5 text-sm text-muted">{dictionary.formats}</p>
        </div>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={handleInputChange} className="sr-only" tabIndex={-1} />
      </div>
      {error && <p id="upload-error" role="alert" className="mt-3 text-sm font-medium text-bad">{error}</p>}
    </div>
  );
}
