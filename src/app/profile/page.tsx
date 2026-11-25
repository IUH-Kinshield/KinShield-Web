"use client";

import { useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { isUnauthorizedProfileError } from "@/lib/profile-state";

export default function ProfilePage() {
  const router = useRouter();
  const query = useCurrentUser();
  const logoutMutation = useLogout();
  const unauthorized = query.isError && isUnauthorizedProfileError(query.error);

  useEffect(() => {
    if (unauthorized || logoutMutation.isSuccess) {
      router.replace("/auth");
    }
  }, [logoutMutation.isSuccess, router, unauthorized]);

  if (query.isPending || unauthorized) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-4 py-8">
        <Card className="w-full max-w-lg rounded-[1.75rem] border-border bg-card shadow-xl shadow-primary/[0.06]">
          <CardContent className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
            <ShieldCheck className="size-5 animate-pulse text-primary" aria-hidden="true" />
            <p role="status" aria-live="polite">
              {unauthorized ? "Đang chuyển đến trang đăng nhập..." : "Đang tải hồ sơ..."}
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (query.isError) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-4 py-8">
        <Card className="w-full max-w-lg rounded-[1.75rem] border-border bg-card shadow-xl shadow-primary/[0.06]">
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-foreground">
              Không thể tải hồ sơ
            </CardTitle>
            <CardDescription className="leading-6 text-muted-foreground">
              Vui lòng kiểm tra kết nối rồi thử lại.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => void query.refetch()}
              className="h-11 w-full rounded-xl bg-primary font-bold text-primary-foreground hover:bg-primary/90"
            >
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const user = query.data;
  if (!user) {
    return null;
  }

  return (
    <main className="min-h-svh bg-background px-4 py-8 sm:px-6 sm:py-12">
      <section className="mx-auto w-full max-w-2xl">
        <header className="mb-6 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
          <span className="text-sm font-extrabold tracking-[0.18em] text-primary">
            KINSHIELD
          </span>
        </header>
        <Card className="rounded-[1.75rem] border-border bg-card shadow-xl shadow-primary/[0.06]">
          <CardHeader>
            <CardTitle className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
              Hồ sơ của bạn
            </CardTitle>
            <CardDescription className="leading-6 text-muted-foreground">
              Thông tin tài khoản KinShield của bạn.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-border">
              <div className="py-4 first:pt-0">
                <dt className="text-sm text-muted-foreground">Họ và tên</dt>
                <dd className="mt-1 font-semibold text-foreground">{user.displayName}</dd>
              </div>
              <div className="py-4">
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="mt-1 break-all font-semibold text-foreground">{user.email}</dd>
              </div>
              <div className="py-4">
                <dt className="text-sm text-muted-foreground">Trạng thái email</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {user.emailVerified ? "Đã xác minh" : "Chưa xác minh"}
                </dd>
              </div>
              <div className="py-4 last:pb-0">
                <dt className="text-sm text-muted-foreground">Ngày tham gia</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {new Intl.DateTimeFormat("vi-VN", { dateStyle: "long" }).format(
                    new Date(user.createdAt),
                  )}
                </dd>
              </div>
            </dl>
            <Button
              variant="destructive"
              className="mt-6 h-11 w-full rounded-xl font-bold"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
            >
              {logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
