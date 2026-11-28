"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { AuthFieldConfig } from "@/lib/auth-validation";

type AuthFieldProps = {
  field: AuthFieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
};

export function AuthField({ field, value, error, onChange }: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = `auth-${field.name}`;
  const errorId = `${inputId}-error`;
  const isPassword = field.type === "password";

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
      <div className="relative">
        <Input
          id={inputId}
          name={field.name}
          type={isPassword && showPassword ? "text" : field.type}
          value={value}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete}
          inputMode={field.inputMode}
          maxLength={field.maxLength}
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(field.name, event.target.value)}
          className={`h-11 rounded-xl border-input bg-card px-3 text-sm focus-visible:border-ring focus-visible:ring-ring/20 ${
            isPassword ? "pr-11" : ""
          }`}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-1 my-auto inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
