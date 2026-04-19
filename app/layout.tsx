import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { createClient } from '@/lib/supabase/server'
import { UserNav } from '@/components/user-nav'

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "健身训练追踪系统",
  description: "记录和追踪你的健身训练数据",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <html lang="zh-CN" className={cn("font-sans", geist.variable)}>
      <body>
        {user && (
          <header className="border-b border-zinc-200 dark:border-zinc-800">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
              <div className="text-lg font-semibold">健身训练追踪</div>
              <UserNav user={user} />
            </div>
          </header>
        )}
        <main>{children}</main>
      </body>
    </html>
  );
}
