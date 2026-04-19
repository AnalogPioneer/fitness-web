import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createWorkout } from './workouts'
import type { WorkoutInput } from '@/lib/types/workouts'

// Mock Supabase client
const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: mockGetUser,
    },
    from: mockFrom,
  })),
}))

export { mockGetUser, mockFrom }

// Mock Next.js cache
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

describe('createWorkout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return error if user is not authenticated', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    } as any)

    const workoutData: WorkoutInput = {
      date: new Date('2026-04-20'),
      exercises: [
        {
          name: '深蹲',
          restSeconds: 90,
          sets: [
            { reps: 10, weight: 100 },
          ],
        },
      ],
    }

    const result = await createWorkout(workoutData)
    expect(result).toEqual({ error: 'Unauthorized' })
  })

  it('should return error if validation fails', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: 'user-123' } },
      error: null,
    } as any)

    const invalidData: any = {
      date: new Date('2026-04-20'),
      exercises: [], // Empty array should fail validation
    }

    const result = await createWorkout(invalidData)
    expect(result.error).toBeDefined()
    expect(result.error).toContain('至少需要一个动作')
  })

  it('should create workout with nested exercises and sets', async () => {
    const { revalidatePath } = await import('next/cache')

    mockGetUser.mockResolvedValue({
      data: { user: { id: 'user-123' } },
      error: null,
    } as any)

    const mockWorkout = { id: 'workout-123', user_id: 'user-123' }
    const mockExercise = { id: 'exercise-123', workout_id: 'workout-123' }

    mockFrom.mockImplementation((table: string) => {
      if (table === 'workouts') {
        return {
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: mockWorkout, error: null }),
            })),
          })),
        }
      }
      if (table === 'exercises') {
        return {
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: mockExercise, error: null }),
            })),
          })),
        }
      }
      if (table === 'sets') {
        return {
          insert: vi.fn().mockResolvedValue({ data: [], error: null }),
        }
      }
    })

    const workoutData: WorkoutInput = {
      date: new Date('2026-04-20'),
      notes: '测试训练',
      exercises: [
        {
          name: '深蹲',
          restSeconds: 90,
          sets: [
            { reps: 10, weight: 100 },
            { reps: 8, weight: 110 },
          ],
        },
      ],
    }

    const result = await createWorkout(workoutData)
    expect(result).toEqual({ success: true, workoutId: 'workout-123' })
    expect(revalidatePath).toHaveBeenCalledWith('/workouts')
  })
})
