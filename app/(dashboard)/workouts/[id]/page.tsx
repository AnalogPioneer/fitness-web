import { getWorkout } from '@/lib/actions/workouts'
import { WorkoutDetail } from '@/components/workout-detail'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

interface WorkoutPageProps {
  params: { id: string }
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { id } = await params
  const result = await getWorkout(id)

  if ('error' in result) {
    notFound()
  }

  const workout = result.data

  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/workouts">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Link>
        </Button>
      </div>

      <WorkoutDetail workout={workout} />
    </div>
  )
}
