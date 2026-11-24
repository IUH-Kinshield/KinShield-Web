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
        <label htmlFor={inputId} className="text-sm font-semibold text-[#1e2229]">
          {field.label}
        </label>
        {field.action ? (
          <Link
            href={field.action.href}
            className="text-xs font-medium text-[#777d86] transition hover:text-[#264673]"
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
        className="h-11 rounded-xl border-[#e5ddd0] bg-white px-3 text-sm focus-visible:border-[#264673] focus-visible:ring-[#264673]/20"
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-[#b91c1c]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
