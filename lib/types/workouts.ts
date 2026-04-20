import { z } from 'zod'
import { workoutSchema, exerciseSchema, setSchema } from '@/lib/validations/workouts'

export type WorkoutInput = z.infer<typeof workoutSchema>
export type ExerciseInput = z.infer<typeof exerciseSchema>
export type SetInput = z.infer<typeof setSchema>

export interface Workout {
  id: string
  user_id: string
  date: string
  notes: string | null
  created_at: string
  updated_at: string
  user_email?: string  // 从 profiles 表 join 获取
}

export interface Exercise {
  id: string
  workout_id: string
  name: string
  rest_seconds: number
  order_index: number
  created_at: string
}

export interface Set {
  id: string
  exercise_id: string
  reps: number
  weight: number
  order_index: number
  created_at: string
}

export interface WorkoutWithDetails extends Workout {
  exercises: (Exercise & {
    sets: Set[]
  })[]
}
