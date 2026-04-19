'use client'

import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { workoutSchema } from '@/lib/validations/workouts'
import { createWorkout } from '@/lib/actions/workouts'
import type { WorkoutInput } from '@/lib/types/workouts'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import ExerciseInput from './exercise-input'
import { RestTimer } from './rest-timer'

export function WorkoutForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<WorkoutInput>({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      date: new Date(),
      notes: '',
      exercises: [
        {
          name: '',
          restSeconds: 60,
          sets: [{ reps: 1, weight: 0 }],
        },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'exercises',
  })

  const onSubmit = async (data: WorkoutInput) => {
    setIsSubmitting(true)
    setError(null)

    const result = await createWorkout(data)

    if ('error' in result) {
      setError(result.error || 'An error occurred')
      setIsSubmitting(false)
    } else {
      router.push('/workouts')
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* 组间休息计时器 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">
          组间休息计时器
        </h3>
        <RestTimer initialSeconds={60} />
      </div>

      {/* 日期输入 */}
      <div>
        <Label htmlFor="date">训练日期</Label>
        <Input
          id="date"
          type="date"
          {...form.register('date', { valueAsDate: true })}
        />
        {form.formState.errors.date && (
          <p className="text-sm text-red-500 mt-1">
            {form.formState.errors.date.message}
          </p>
        )}
      </div>

      {/* 备注输入 */}
      <div>
        <Label htmlFor="notes">备注(可选)</Label>
        <Textarea
          id="notes"
          placeholder="今天的训练感受..."
          {...form.register('notes')}
        />
        {form.formState.errors.notes && (
          <p className="text-sm text-red-500 mt-1">
            {form.formState.errors.notes.message}
          </p>
        )}
      </div>

      {/* 动作列表 */}
      <div className="space-y-4">
        <Label>动作</Label>
        {fields.map((field, index) => (
          <ExerciseInput
            key={field.id}
            index={index}
            form={form}
            onRemove={() => remove(index)}
            canRemove={fields.length > 1}
          />
        ))}
        {form.formState.errors.exercises && (
          <p className="text-sm text-red-500">
            {form.formState.errors.exercises.message}
          </p>
        )}
      </div>

      {/* 添加动作按钮 */}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          append({
            name: '',
            restSeconds: 60,
            sets: [{ reps: 1, weight: 0 }],
          })
        }
      >
        + 添加动作
      </Button>

      {/* 错误消息 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* 提交按钮 */}
      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '保存中...' : '保存训练'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          取消
        </Button>
      </div>
    </form>
  )
}
