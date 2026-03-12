"use client";

import React, { useRef } from "react";
import { cn } from "../../lib/utils";

export interface FileInputProps {
  accept?: string;
  onChange: (file: File | null) => void;
  children?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function FileInput({
  accept,
  onChange,
  children,
  disabled = false,
  className = "",
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onChange(file);
  };

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />
      <div onClick={handleClick} className={cn(className)}>
        {children}
      </div>
    </>
  );
}

export default FileInput;
