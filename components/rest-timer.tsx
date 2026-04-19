'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Play, Pause, RotateCcw } from 'lucide-react'

interface RestTimerProps {
  initialSeconds?: number
}

export function RestTimer({ initialSeconds = 60 }: RestTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((s) => s - 1)
      }, 1000)
    } else if (seconds === 0) {
      setIsActive(false)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, seconds])

  const toggle = () => setIsActive(!isActive)

  const reset = () => {
    setSeconds(initialSeconds)
    setIsActive(false)
  }

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-gray-50">
      <div className="text-5xl font-bold tabular-nums">
        {formatTime(seconds)}
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          onClick={toggle}
          variant={isActive ? 'secondary' : 'default'}
        >
          {isActive ? (
            <>
              <Pause className="h-4 w-4 mr-2" />
              暂停
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" />
              开始
            </>
          )}
        </Button>

        <Button type="button" onClick={reset} variant="outline">
          <RotateCcw className="h-4 w-4 mr-2" />
          重置
        </Button>
      </div>

      {seconds === 0 && (
        <p className="text-sm text-green-600 font-medium">
          休息时间到!
        </p>
      )}
    </div>
  )
}
