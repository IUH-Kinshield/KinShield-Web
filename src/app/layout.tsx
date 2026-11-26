import type { Metadata } from 'next';
import { AppProviders } from '@/components/providers/AppProviders';
import { Be_Vietnam_Pro, Nunito } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-vietnam',
  display: 'swap',
});

const nunitoDisplay = Nunito({
  subsets: ['vietnamese', 'latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KinShield – Khiên Gia Đình',
  description:
    'Giúp cha mẹ không bị lừa mất tiền qua điện thoại: nhắc bằng giọng nói khi cuộc gọi có dấu hiệu lừa đảo, và hỏi ý con trước khi chuyển khoản lớn.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${nunitoDisplay.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-background text-foreground font-sans leading-relaxed selection:bg-primary/15">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
