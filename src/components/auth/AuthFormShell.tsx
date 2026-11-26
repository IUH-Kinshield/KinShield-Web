import Image from "next/image";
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
    <main className="min-h-svh viet-craft-bg px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:gap-16">
        <aside className="hidden max-w-xl flex-col justify-center gap-8 lg:flex">
          <Link href="/" className="inline-flex w-fit items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <span className="text-sm font-extrabold tracking-[0.16em] text-primary">
              KINSHIELD
            </span>
          </Link>
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-story-blush px-3.5 py-1 text-xs font-extrabold text-primary">
              An tâm cho cả nhà
            </span>
            <h1 className="max-w-lg font-serif text-5xl font-extrabold leading-tight tracking-tight text-foreground">
              Một lớp bảo vệ dịu dàng cho gia đình.
            </h1>
            <p className="max-w-md text-base leading-7 text-muted-foreground">
              Tạo không gian ấm áp để ba mẹ tự tin dùng điện thoại mỗi ngày, còn con cái đi xa vẫn
              luôn yên tâm.
            </p>
          </div>
          <div className="storybook-card relative w-full max-w-md overflow-hidden rounded-[2.25rem] p-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem]">
              <Image
                src="/illustrations/auth-family.jpg"
                alt="Gia đình Việt Nam hạnh phúc trong ngôi nhà mái ngói đỏ được bảo vệ bởi KinShield"
                fill
                sizes="448px"
                className="object-cover anim-ken-burns"
                priority
              />
            </div>
            <div className="grid grid-cols-3 gap-2 px-2 pt-3 pb-1 text-center text-[11px] font-bold">
              <span className="rounded-full bg-story-blush py-1 text-primary">Soi X-Ray</span>
              <span className="rounded-full bg-story-butter py-1 text-warning-foreground">
                Giọng Việt
              </span>
              <span className="rounded-full bg-story-sage py-1 text-success-foreground">
                Giữ tiền 180s
              </span>
            </div>
          </div>
        </aside>

        <section className="mx-auto w-full max-w-[460px]">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 lg:hidden">
            <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-extrabold tracking-[0.16em] text-primary">
              KINSHIELD
            </span>
          </Link>

          <Card className="storybook-card gap-0 rounded-[2.25rem] py-0">
            <CardHeader className="gap-2 px-6 pt-7 sm:px-8 sm:pt-8">
              <CardTitle className="font-serif text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {title}
              </CardTitle>
              <CardDescription className="text-sm leading-6 text-muted-foreground">
                {description}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
              {children}
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
            KinShield giúp gia đình nhận biết rủi ro — không bao giờ yêu cầu bạn chia sẻ mã OTP.
          </p>
        </section>
      </div>
    </main>
  );
}
