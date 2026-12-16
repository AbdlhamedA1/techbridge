"use client";

import { useRef } from "react";
import { Icon } from "@techbridge/ui";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = [".pdf", ".doc", ".docx"];

export interface CvUploadProps {
  id: string;
  fileName: string;
  error?: string;
  onSelect: (fileName: string) => void;
  onError: (message: string) => void;
}

/** CV dropzone: one file, PDF or Word, 10 MB ceiling. */
export function CvUpload({ id, fileName, error, onSelect, onError }: CvUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED.includes(extension)) {
      onError("Upload a PDF or Word document.");
      return;
    }
    if (file.size > MAX_BYTES) {
      onError("That file is larger than 10 MB.");
      return;
    }
    onSelect(file.name);
  }

  return (
    <div className="tb-field">
      <span className="tb-field__label" id={`${id}-label`}>
        CV
      </span>
      <button
        type="button"
        className="dropzone"
        onClick={() => inputRef.current?.click()}
        aria-labelledby={`${id}-label`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
      >
        <Icon name="book" size={18} />
        {fileName ? (
          <span className="dropzone__file">{fileName}</span>
        ) : (
          <span>Choose a file or drop it here</span>
        )}
        <span className="tb-field__hint" id={`${id}-hint`}>
          PDF or Word, up to 10 MB
        </span>
      </button>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept=".pdf,.doc,.docx"
        className="tb-visually-hidden"
        onChange={(event) => handleChange(event.target.files)}
      />
      {error ? (
        <p className="tb-field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
