import { useState } from 'react'
import { Training } from '../types'
import { ProgressBar } from './ProgressBar'

interface TrainingCardProps {
  training: Training
  onEdit: (training: Training) => void
  onLogTime: (training: Training) => void
  onUpdateProgress: (id: string, progress: number) => void
  onMarkComplete: (id: string) => void
  onDelete: (id: string) => void
}

const providerColors: Record<string, string> = {
  Databricks: 'bg-red-100 text-red-800',
  Microsoft: 'bg-blue-100 text-blue-800',
  Anthropic: 'bg-orange-100 text-orange-800',
  Google: 'bg-green-100 text-green-800',
  AWS: 'bg-yellow-100 text-yellow-800',
  default: 'bg-gray-100 text-gray-800',
}

const categoryLabels: Record<string, string> = {
  data_engineering: 'Data Engineering',
  ml: 'Machine Learning',
  ai_tools: 'AI Tools',
  ai_architecture: 'AI Architecture',
  ai_leadership: 'AI Leadership',
  cloud: 'Cloud',
  other: 'Other',
}

function getDaysRemaining(targetDate: string | null): number | null {
  if (!targetDate) return null
  const target = new Date(targetDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diffTime = target.getTime() - today.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export function TrainingCard({
  training,
  onEdit,
  onLogTime,
  onUpdateProgress,
  onMarkComplete,
  onDelete,
}: TrainingCardProps) {
  const [showNotes, setShowNotes] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const [editingProgress, setEditingProgress] = useState(false)
  const [progressValue, setProgressValue] = useState(training.progress_percent)

  const providerColor = providerColors[training.provider] || providerColors.default
  const daysRemaining = getDaysRemaining(training.target_date)

  const handleProgressSubmit = () => {
    onUpdateProgress(training.id, progressValue)
    setEditingProgress(false)
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate" title={training.name}>
              {training.name}
            </h3>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${providerColor}`}>
                {training.provider}
              </span>
              {training.category && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  {categoryLabels[training.category] || training.category}
                </span>
              )}
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 hover:bg-gray-100 rounded-full"
            >
              <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
            {showActions && (
              <div className="absolute right-0 mt-1 w-36 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                <button
                  onClick={() => {
                    onEdit(training)
                    setShowActions(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    onLogTime(training)
                    setShowActions(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Log Time
                </button>
                {training.status !== 'completed' && (
                  <button
                    onClick={() => {
                      onMarkComplete(training.id)
                      setShowActions(false)
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-green-600"
                  >
                    Mark Complete
                  </button>
                )}
                <button
                  onClick={() => {
                    onDelete(training.id)
                    setShowActions(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="p-4">
        {editingProgress ? (
          <div className="flex gap-2 items-center">
            <input
              type="number"
              min="0"
              max="100"
              value={progressValue}
              onChange={(e) => setProgressValue(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-20 px-2 py-1 border rounded text-sm"
            />
            <span className="text-sm text-gray-500">%</span>
            <button
              onClick={handleProgressSubmit}
              className="px-2 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            >
              Save
            </button>
            <button
              onClick={() => {
                setProgressValue(training.progress_percent)
                setEditingProgress(false)
              }}
              className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div
            onClick={() => training.status !== 'completed' && setEditingProgress(true)}
            className={training.status !== 'completed' ? 'cursor-pointer' : ''}
            title={training.status !== 'completed' ? 'Click to edit progress' : ''}
          >
            <ProgressBar percent={training.progress_percent} status={training.status} />
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="px-4 pb-4 flex gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{training.hours_logged}h logged</span>
        </div>
        {daysRemaining !== null && (
          <div className={`flex items-center gap-1 ${daysRemaining < 0 ? 'text-red-600' : daysRemaining <= 7 ? 'text-yellow-600' : ''}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>
              {daysRemaining < 0
                ? `${Math.abs(daysRemaining)}d overdue`
                : daysRemaining === 0
                ? 'Due today'
                : `${daysRemaining}d remaining`}
            </span>
          </div>
        )}
      </div>

      {/* Notes Toggle */}
      {training.notes && (
        <div className="border-t border-gray-100">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="w-full px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 flex justify-between items-center"
          >
            <span>Notes</span>
            <svg
              className={`w-4 h-4 transition-transform ${showNotes ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showNotes && (
            <div className="px-4 pb-4 text-sm text-gray-700 whitespace-pre-wrap">
              {training.notes}
            </div>
          )}
        </div>
      )}

      {/* Link */}
      {training.url && (
        <div className="border-t border-gray-100 px-4 py-2">
          <a
            href={training.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <span>View Course</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      )}
    </div>
  )
}
