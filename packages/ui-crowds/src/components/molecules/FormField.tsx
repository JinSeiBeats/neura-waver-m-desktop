"use client";

import React from "react";
import { Input, Label, ErrorMessage } from "../atoms";
import { cn } from "../../lib/utils";

export interface FormFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
  darkMode?: boolean;
}

export function FormField({
  label,
  error,
  required = false,
  darkMode = false,
  id,
  className,
  ...inputProps
}: FormFieldProps) {
  const fieldId = id || `field-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className={cn("mb-4", className)}>
      <Label htmlFor={fieldId} className={darkMode ? "text-gray-300" : ""}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        id={fieldId}
        className={cn(
          error && "border-red-500",
          darkMode && "bg-gray-800 border-gray-600 text-white",
        )}
        {...inputProps}
      />
      {error && <ErrorMessage message={error} darkMode={darkMode} />}
    </div>
  );
}

export default FormField;
