"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthFlow } from "@/components/auth/AuthFlowProvider";
import { AuthField } from "@/components/auth/AuthField";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { authFormConfig, authSchemas, type AuthFlow } from "@/lib/auth-validation";

type AuthFormProps = {
  flow: AuthFlow;
};

function createInitialValues(flow: AuthFlow) {
  return Object.fromEntries(authFormConfig[flow].fields.map((field) => [field.name, ""]));
}

export function AuthForm({ flow }: AuthFormProps) {
  const config = authFormConfig[flow];
  const router = useRouter();
  const { pendingVerificationEmail, setPendingVerificationEmail } = useAuthFlow();
  const hasPendingVerificationEmailOnEntry = useRef(Boolean(pendingVerificationEmail));
  const [values, setValues] = useState<Record<string, string>>(() => createInitialValues(flow));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (flow === "verifyEmail" && !hasPendingVerificationEmailOnEntry.current) {
      router.replace("/auth/register");
    }
  }, [flow, router]);

  function updateField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setNotice("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (flow === "verifyEmail" && !pendingVerificationEmail) {
      router.replace("/auth/register");
      return;
    }

    const valuesToValidate =
      flow === "verifyEmail"
        ? { ...values, email: pendingVerificationEmail ?? "" }
        : values;
    const result = authSchemas[flow].safeParse(valuesToValidate);

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0];
        if (typeof fieldName === "string" && !nextErrors[fieldName]) {
          nextErrors[fieldName] = issue.message;
        }
      }
      setErrors(nextErrors);
      setNotice("");
      return;
    }

    setErrors({});
    setNotice("");

    switch (flow) {
      case "register":
        setPendingVerificationEmail(values.email);
        router.push("/auth/email/verify");
        return;
      case "verifyEmail":
        setPendingVerificationEmail(null);
        router.replace("/auth");
        return;
      case "forgotPassword":
        router.push("/auth/password/reset");
        return;
      case "resetPassword":
        router.replace("/auth");
        return;
      default:
        setNotice("Thông tin hợp lệ. Kết nối API xác thực chưa được triển khai.");
    }
  }

  return (
    <AuthFormShell title={config.title} description={config.description}>
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        <div className="space-y-4">
          {config.fields.map((field) => (
            <AuthField
              key={field.name}
              field={field}
              value={values[field.name] ?? ""}
              error={errors[field.name]}
              onChange={updateField}
            />
          ))}
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-xl bg-[#264673] font-bold text-white hover:bg-[#1c3559]"
        >
          {config.submitLabel}
        </Button>

        {notice ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#2e6f5e]/20 bg-[#ebf5f2] px-4 py-3 text-sm leading-6 text-[#245848]"
          >
            {notice}
          </p>
        ) : null}

        <nav aria-label="Tùy chọn tài khoản" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {config.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[#264673] underline-offset-4 transition hover:text-[#c85a32] hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </form>
    </AuthFormShell>
  );
}
