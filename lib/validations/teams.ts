import { z } from 'zod'

export const inviteCodeSchema = z.object({
  inviteCode: z.string()
    .length(6, '邀请码必须是 6 位')
    .regex(/^[A-Z0-9]{6}$/, '邀请码只能包含大写字母和数字')
})

export type InviteCodeInput = z.infer<typeof inviteCodeSchema>
