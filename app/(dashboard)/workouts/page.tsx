import { getWorkouts } from '@/lib/actions/workouts'
import { WorkoutCard } from '@/components/workout-card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface WorkoutsPageProps {
  searchParams: { startDate?: string; endDate?: string }
}

export default async function WorkoutsPage({
  searchParams,
}: WorkoutsPageProps) {
  const result = await getWorkouts({
    startDate: searchParams.startDate,
    endDate: searchParams.endDate,
  })

  if ('error' in result) {
    return (
      <div className="container py-8">
        <p className="text-red-500">{result.error}</p>
      </div>
    )
  }

  const workouts = result.data

  return (
    <div className="container max-w-4xl py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">训练历史</h1>
          <p className="text-gray-600 mt-2">
            共 {workouts.length} 次训练
          </p>
        </div>

        <Button asChild>
          <Link href="/workouts/new">
            <Plus className="h-4 w-4 mr-2" />
            记录训练
          </Link>
        </Button>
      </div>

      {/* TODO: 日期筛选器 - v1 暂时省略,v2 添加 */}

      {workouts.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-gray-50">
          <p className="text-gray-600 mb-4">还没有训练记录</p>
          <Button asChild>
            <Link href="/workouts/new">开始记录第一次训练</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {workouts.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      )}
    </div>
  )
}
