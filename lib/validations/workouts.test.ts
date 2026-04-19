import { describe, it, expect } from 'vitest'
import { setSchema, exerciseSchema, workoutSchema } from './workouts'

describe('setSchema', () => {
  it('validates valid set data', () => {
    const result = setSchema.safeParse({ reps: 10, weight: 50.5 })
    expect(result.success).toBe(true)
  })

  it('rejects reps less than 1', () => {
    const result = setSchema.safeParse({ reps: 0, weight: 50 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('次数必须大于0')
    }
  })

  it('rejects negative weight', () => {
    const result = setSchema.safeParse({ reps: 10, weight: -5 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('重量不能为负数')
    }
  })

  it('accepts zero weight', () => {
    const result = setSchema.safeParse({ reps: 10, weight: 0 })
    expect(result.success).toBe(true)
  })
})

describe('exerciseSchema', () => {
  it('validates valid exercise data', () => {
    const result = exerciseSchema.safeParse({
      name: '卧推',
      restSeconds: 90,
      sets: [{ reps: 10, weight: 60 }],
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = exerciseSchema.safeParse({
      name: '',
      restSeconds: 60,
      sets: [{ reps: 10, weight: 60 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('动作名称不能为空')
    }
  })

  it('rejects name longer than 100 characters', () => {
    const result = exerciseSchema.safeParse({
      name: 'a'.repeat(101),
      restSeconds: 60,
      sets: [{ reps: 10, weight: 60 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('动作名称最多100个字符')
    }
  })

  it('rejects restSeconds greater than 600', () => {
    const result = exerciseSchema.safeParse({
      name: '深蹲',
      restSeconds: 601,
      sets: [{ reps: 10, weight: 60 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('休息时间最多600秒')
    }
  })

  it('applies default restSeconds of 60', () => {
    const result = exerciseSchema.safeParse({
      name: '深蹲',
      sets: [{ reps: 10, weight: 60 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.restSeconds).toBe(60)
    }
  })

  it('rejects empty sets array', () => {
    const result = exerciseSchema.safeParse({
      name: '深蹲',
      restSeconds: 60,
      sets: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('至少需要一组')
    }
  })
})

describe('workoutSchema', () => {
  it('validates valid workout data', () => {
    const result = workoutSchema.safeParse({
      date: '2026-04-20',
      notes: '今天状态不错',
      exercises: [
        {
          name: '卧推',
          restSeconds: 90,
          sets: [{ reps: 10, weight: 60 }],
        },
      ],
    })
    expect(result.success).toBe(true)
  })

  it('coerces string date to Date object', () => {
    const result = workoutSchema.safeParse({
      date: '2026-04-20',
      exercises: [
        {
          name: '卧推',
          sets: [{ reps: 10, weight: 60 }],
        },
      ],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.date).toBeInstanceOf(Date)
    }
  })

  it('makes notes optional', () => {
    const result = workoutSchema.safeParse({
      date: '2026-04-20',
      exercises: [
        {
          name: '卧推',
          sets: [{ reps: 10, weight: 60 }],
        },
      ],
    })
    expect(result.success).toBe(true)
  })

  it('rejects notes longer than 500 characters', () => {
    const result = workoutSchema.safeParse({
      date: '2026-04-20',
      notes: 'a'.repeat(501),
      exercises: [
        {
          name: '卧推',
          sets: [{ reps: 10, weight: 60 }],
        },
      ],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('备注最多500个字符')
    }
  })

  it('rejects empty exercises array', () => {
    const result = workoutSchema.safeParse({
      date: '2026-04-20',
      exercises: [],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('至少需要一个动作')
    }
  })
})
