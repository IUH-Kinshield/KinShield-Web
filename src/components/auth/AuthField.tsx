"use client";

import { Input } from "@/components/ui/input";
import type { AuthFieldConfig } from "@/lib/auth-validation";
import Link from "next/link";

type AuthFieldProps = {
  field: AuthFieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
};

export function AuthField({ field, value, error, onChange }: AuthFieldProps) {
  const inputId = `auth-${field.name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
          {field.label}
        </label>
        {field.action ? (
          <Link
            href={field.action.href}
            className="text-xs font-medium text-muted-foreground transition hover:text-primary"
          >
            {field.action.label}
          </Link>
        ) : null}
      </div>
      <Input
        id={inputId}
        name={field.name}
        type={field.type}
        value={value}
        placeholder={field.placeholder}
        autoComplete={field.autoComplete}
        inputMode={field.inputMode}
        maxLength={field.maxLength}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(field.name, event.target.value)}
        className="h-11 rounded-xl border-input bg-card px-3 text-sm focus-visible:border-ring focus-visible:ring-ring/20"
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
