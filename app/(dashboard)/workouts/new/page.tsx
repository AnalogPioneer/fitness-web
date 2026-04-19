import { WorkoutForm } from '@/components/workout-form'

export default function NewWorkoutPage() {
  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">记录训练</h1>
        <p className="text-gray-600 mt-2">
          添加今天的训练动作和组数
        </p>
      </div>

      <WorkoutForm />
    </div>
  )
}
