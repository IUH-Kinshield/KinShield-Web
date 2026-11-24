import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AuthFormShellProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export function AuthFormShell({ title, description, children }: AuthFormShellProps) {
  return (
    <main className="min-h-svh bg-[#f9f6f0] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:gap-16">
        <aside className="hidden max-w-xl flex-col justify-center gap-8 lg:flex">
          <Link href="/" className="inline-flex w-fit items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#264673] text-white shadow-lg shadow-[#264673]/20">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <span className="text-sm font-extrabold tracking-[0.18em] text-[#264673]">
              KINSHIELD
            </span>
          </Link>
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c85a32]">
              An tâm cho cả nhà
            </p>
            <h1 className="max-w-lg font-serif text-5xl font-semibold leading-tight tracking-tight text-[#1e2229]">
              Một lớp bảo vệ dịu dàng cho gia đình.
            </h1>
            <p className="max-w-md text-base leading-7 text-[#5a616d]">
              Tạo không gian an toàn để cả nhà cùng nhận biết rủi ro và bảo vệ những điều quan
              trọng.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#e5ddd0] bg-white/80 p-4 text-sm text-[#5a616d]">
            <span className="size-2 rounded-full bg-[#2e6f5e]" />
            Quyền riêng tư và sự an tâm luôn được đặt lên trước.
          </div>
        </aside>

        <section className="mx-auto w-full max-w-[460px]">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-[#264673] text-white">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-extrabold tracking-[0.16em] text-[#264673]">
              KINSHIELD
            </span>
          </Link>

          <Card className="gap-0 rounded-[1.75rem] border-[#e5ddd0] bg-white py-0 shadow-xl shadow-[#264673]/[0.06]">
            <CardHeader className="gap-2 px-6 pt-7 sm:px-8 sm:pt-8">
              <CardTitle className="font-serif text-2xl font-bold tracking-tight text-[#1e2229] sm:text-3xl">
                {title}
              </CardTitle>
              <CardDescription className="text-sm leading-6 text-[#5a616d]">
                {description}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
              {children}
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-xs leading-5 text-[#777d86]">
            KinShield giúp gia đình nhận biết rủi ro — không bao giờ yêu cầu bạn chia sẻ mã OTP.
          </p>
        </section>
      </div>
    </main>
  );
}
