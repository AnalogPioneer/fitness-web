import Link from 'next/link'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Workout } from '@/lib/types/workouts'
import { Calendar, FileText } from 'lucide-react'

interface WorkoutCardProps {
  workout: Workout
  exerciseCount?: number
  showUser?: boolean
}

export function WorkoutCard({ workout, exerciseCount, showUser = false }: WorkoutCardProps) {
  return (
    <Link
      href={`/workouts/${workout.id}`}
      className="block border rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* 修复 WARNING #2: 显示用户邮箱而非 UUID */}
          {showUser && workout.user_email && (
            <p className="text-sm text-gray-600 mb-2">
              用户: {workout.user_email}
            </p>
          )}

          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Calendar className="h-4 w-4" />
            <time dateTime={workout.date}>
              {format(new Date(workout.date), 'yyyy年MM月dd日 EEEE', {
                locale: zhCN,
              })}
            </time>
          </div>

          {exerciseCount !== undefined && (
            <p className="text-sm text-gray-700">
              {exerciseCount} 个动作
            </p>
          )}

          {workout.notes && (
            <div className="flex items-start gap-2 mt-2 text-sm text-gray-600">
              <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p className="line-clamp-2">{workout.notes}</p>
            </div>
          )}
        </div>

        <div className="text-sm text-gray-400">
          {format(new Date(workout.created_at), 'HH:mm')}
        </div>
      </div>
    </Link>
  )
}
