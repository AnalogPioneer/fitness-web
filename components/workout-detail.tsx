'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { WorkoutWithDetails } from '@/lib/types/workouts'
import { deleteWorkout } from '@/lib/actions/workouts'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, Calendar, FileText } from 'lucide-react'
import Link from 'next/link'

interface WorkoutDetailProps {
  workout: WorkoutWithDetails
}

export function WorkoutDetail({ workout }: WorkoutDetailProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('确定要删除这次训练记录吗?')) return

    setIsDeleting(true)
    const result = await deleteWorkout(workout.id)

    if ('error' in result) {
      alert(result.error)
      setIsDeleting(false)
    } else {
      router.push('/workouts')
    }
  }

  return (
    <div className="space-y-6">
      {/* 头部信息 */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-gray-600 mb-2">
            <Calendar className="h-5 w-5" />
            <time dateTime={workout.date} className="text-lg">
              {format(new Date(workout.date), 'yyyy年MM月dd日 EEEE', {
                locale: zhCN,
              })}
            </time>
          </div>

          {workout.notes && (
            <div className="flex items-start gap-2 text-gray-700 mt-2">
              <FileText className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <p>{workout.notes}</p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/workouts/${workout.id}/edit`}>
              <Pencil className="h-4 w-4 mr-2" />
              编辑
            </Link>
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {isDeleting ? '删除中...' : '删除'}
          </Button>
        </div>
      </div>

      {/* 动作列表 */}
      <div className="space-y-6">
        {workout.exercises.map((exercise, index) => (
          <div key={exercise.id} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                {index + 1}. {exercise.name}
              </h3>
              <span className="text-sm text-gray-600">
                休息 {exercise.rest_seconds} 秒
              </span>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-4 text-sm font-medium text-gray-600 pb-2 border-b">
                <div>组数</div>
                <div>次数</div>
                <div>重量(kg)</div>
              </div>

              {exercise.sets.map((set, setIndex) => (
                <div
                  key={set.id}
                  className="grid grid-cols-3 gap-4 text-sm"
                >
                  <div>{setIndex + 1}</div>
                  <div>{set.reps}</div>
                  <div>{set.weight}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
