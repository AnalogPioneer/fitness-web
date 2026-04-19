import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '登录 - 健身训练追踪',
  description: '登录或注册健身训练追踪系统',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  )
}
