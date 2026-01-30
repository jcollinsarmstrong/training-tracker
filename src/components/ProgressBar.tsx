import { TrainingStatus } from '../types'

interface ProgressBarProps {
  percent: number
  status: TrainingStatus
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const statusColors: Record<TrainingStatus, string> = {
  not_started: 'bg-gray-400',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
}

const sizeClasses = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
}

export function ProgressBar({
  percent,
  status,
  showLabel = true,
  size = 'md',
}: ProgressBarProps) {
  const colorClass = statusColors[status]
  const heightClass = sizeClasses[size]

  return (
    <div className="w-full">
      <div className={`w-full bg-gray-200 rounded-full ${heightClass} overflow-hidden`}>
        <div
          className={`${colorClass} ${heightClass} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1 text-sm text-gray-600">
          <span className="capitalize">{status.replace('_', ' ')}</span>
          <span className="font-medium">{percent}%</span>
        </div>
      )}
    </div>
  )
}
