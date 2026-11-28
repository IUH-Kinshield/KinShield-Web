import Image from "next/image";
import Link from "next/link";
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
            <span className="grid size-12 place-items-center rounded-2xl bg-white border border-border p-1.5 shadow-md">
              <Image src="/logo.png" alt="KinShield" width={36} height={36} className="size-9 object-contain" priority />
            </span>
            <span className="text-sm font-extrabold tracking-[0.16em] text-primary">
              KINSHIELD
            </span>
          </Link>
          <div className="space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
              An tâm cho cả nhà
            </p>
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
            <div className="flex items-center justify-center gap-3 px-2 pt-3 pb-1 text-xs font-bold text-muted-foreground">
              <span className="text-primary">Soi X-Ray</span>
              <span aria-hidden="true">•</span>
              <span>Giọng Việt ấm áp</span>
              <span aria-hidden="true">•</span>
              <span className="text-success-foreground">Giữ tiền 180s</span>
            </div>
          </div>
        </aside>

        <section className="mx-auto w-full max-w-[460px]">
          <Link href="/" className="mb-6 inline-flex items-center gap-2.5 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-white border border-border p-1.5 shadow-xs">
              <Image src="/logo.png" alt="KinShield" width={28} height={28} className="size-7 object-contain" priority />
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
