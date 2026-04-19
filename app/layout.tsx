import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "健身训练追踪系统",
  description: "记录和追踪你的健身训练数据",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
