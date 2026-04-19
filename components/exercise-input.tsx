'use client'

import { useFieldArray, UseFormReturn } from 'react-hook-form'
import type { WorkoutInput } from '@/lib/types/workouts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Trash2 } from 'lucide-react'

interface ExerciseInputProps {
  index: number
  form: UseFormReturn<WorkoutInput>
  onRemove: () => void
  canRemove: boolean
}

export default function ExerciseInput({
  index,
  form,
  onRemove,
  canRemove,
}: ExerciseInputProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: `exercises.${index}.sets`,
  })

  return (
    <div className="border rounded-lg p-4 space-y-4">
      {/* 动作名称和删除按钮 */}
      <div className="flex gap-4 items-start">
        <div className="flex-1">
          <Label htmlFor={`exercises.${index}.name`}>动作名称</Label>
          <Input
            id={`exercises.${index}.name`}
            placeholder="例如: 深蹲"
            {...form.register(`exercises.${index}.name`)}
          />
          {form.formState.errors.exercises?.[index]?.name && (
            <p className="text-sm text-red-500 mt-1">
              {form.formState.errors.exercises[index]?.name?.message}
            </p>
          )}
        </div>

        <div className="w-32">
          <Label htmlFor={`exercises.${index}.restSeconds`}>休息(秒)</Label>
          <Input
            id={`exercises.${index}.restSeconds`}
            type="number"
            {...form.register(`exercises.${index}.restSeconds`, {
              valueAsNumber: true,
            })}
          />
        </div>

        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            className="mt-6"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* 组数列表 */}
      <div className="space-y-2">
        <Label>组数</Label>
        {fields.map((field, setIndex) => (
          <div key={field.id} className="flex gap-2 items-center">
            <span className="text-sm text-gray-500 w-8">
              {setIndex + 1}.
            </span>
            <div className="flex-1">
              <Input
                type="number"
                placeholder="次数"
                {...form.register(
                  `exercises.${index}.sets.${setIndex}.reps`,
                  { valueAsNumber: true }
                )}
              />
            </div>
            <div className="flex-1">
              <Input
                type="number"
                step="0.01"
                placeholder="重量(kg)"
                {...form.register(
                  `exercises.${index}.sets.${setIndex}.weight`,
                  { valueAsNumber: true }
                )}
              />
            </div>
            {fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(setIndex)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* 添加组按钮 */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ reps: 0, weight: 0 })}
      >
        + 添加组
      </Button>
    </div>
  )
}
