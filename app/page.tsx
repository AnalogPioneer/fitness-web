import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">欢迎回来!</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        您已成功登录。训练记录功能将在 Phase 2 实现。
      </p>
    </div>
  )
}
