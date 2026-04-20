'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { resetInviteCode } from '@/lib/actions/teams'
import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function ResetInviteCodeButton() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleReset() {
    if (!confirm('确定要重置邀请码吗?旧邀请码将立即失效。')) {
      return
    }

    setLoading(true)
    const result = await resetInviteCode()
    setLoading(false)

    if ('error' in result) {
      alert(result.error)
      return
    }

    router.refresh()
  }

  return (
    <Button
      onClick={handleReset}
      disabled={loading}
      variant="outline"
    >
      <RefreshCw className="h-4 w-4 mr-2" />
      {loading ? '重置中...' : '重置邀请码'}
    </Button>
  )
}
