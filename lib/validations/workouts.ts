import { z } from 'zod'

export const setSchema = z.object({
  reps: z.number().int().min(1, '次数必须大于0'),
  weight: z.number().min(0, '重量不能为负数'),
})

export const exerciseSchema = z.object({
  name: z.string().min(1, '动作名称不能为空').max(100, '动作名称最多100个字符'),
  restSeconds: z.number().int().min(0, '休息时间不能为负数').max(600, '休息时间最多600秒').default(60),
  sets: z.array(setSchema).min(1, '至少需要一组'),
})

export const workoutSchema = z.object({
  date: z.coerce.date(),
  notes: z.string().max(500, '备注最多500个字符').optional(),
  exercises: z.array(exerciseSchema).min(1, '至少需要一个动作'),
})
