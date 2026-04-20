import { getMyTeam, getTeamMembers } from '@/lib/actions/teams'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ResetInviteCodeButton } from '@/components/reset-invite-code-button'
import { JoinTeamForm } from '@/components/join-team-form'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export default async function TeamPage() {
  const teamResult = await getMyTeam()
  const membersResult = await getTeamMembers()

  if ('error' in teamResult || 'error' in membersResult) {
    return (
      <div className="container py-8">
        <p className="text-red-500">加载小组信息失败</p>
      </div>
    )
  }

  const team = teamResult.data
  const members = membersResult.data

  return (
    <div className="container max-w-4xl py-8">
      <h1 className="text-3xl font-bold mb-8">训练小组</h1>

      <div className="grid gap-6">
        {/* 邀请码卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>邀请码</CardTitle>
            <CardDescription>
              分享此邀请码,让队友加入你的训练小组
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="text-3xl font-mono font-bold tracking-wider">
                  {team.invite_code}
                </div>
              </div>
              <ResetInviteCodeButton />
            </div>
          </CardContent>
        </Card>

        {/* 加入小组卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>加入其他小组</CardTitle>
            <CardDescription>
              输入邀请码加入队友的训练小组 (将离开当前小组)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <JoinTeamForm />
          </CardContent>
        </Card>

        {/* 成员列表卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>小组成员</CardTitle>
            <CardDescription>
              共 {members.length} 名成员
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium">{member.email}</p>
                    <p className="text-sm text-gray-600">
                      加入于 {formatDistanceToNow(new Date(member.joined_at), {
                        addSuffix: true,
                        locale: zhCN,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
