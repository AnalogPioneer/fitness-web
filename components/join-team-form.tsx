'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { joinTeam } from '@/lib/actions/teams'
import { useRouter } from 'next/navigation'

export function JoinTeamForm() {
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!inviteCode.trim()) {
      setError('请输入邀请码')
      return
    }

    if (!confirm('加入新小组后将离开当前小组,确定继续吗?')) {
      return
    }

    setLoading(true)
    const result = await joinTeam(inviteCode.trim().toUpperCase())
    setLoading(false)

    if ('error' in result) {
      setError(result.error || '加入小组失败')
      return
    }

    alert('成功加入小组!')
    router.push('/workouts')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          type="text"
          placeholder="输入 6 位邀请码 (如 ABC123)"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
          maxLength={6}
          className="font-mono text-lg tracking-wider"
        />
        {error && (
          <p className="text-sm text-red-500 mt-2">{error}</p>
        )}
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? '加入中...' : '加入小组'}
      </Button>
    </form>
  )
}
