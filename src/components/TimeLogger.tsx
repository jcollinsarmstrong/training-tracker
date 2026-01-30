import { useState } from 'react'
import { Training } from '../types'

interface TimeLoggerProps {
  training: Training
  onLogTime: (hours: number) => void
  onClose: () => void
}

export function TimeLogger({ training, onLogTime, onClose }: TimeLoggerProps) {
  const [hours, setHours] = useState<string>('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const hoursNum = parseFloat(hours)
    if (!isNaN(hoursNum) && hoursNum > 0) {
      onLogTime(hoursNum)
      onClose()
    }
  }

  const quickOptions = [0.5, 1, 2, 4]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Log Study Time</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-4">{training.name}</p>
          <p className="text-sm text-gray-500 mb-4">
            Current total: <span className="font-medium">{training.hours_logged}h</span>
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="hours" className="block text-sm font-medium text-gray-700 mb-2">
                Hours to add
              </label>
              <input
                type="number"
                id="hours"
                step="0.25"
                min="0.25"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter hours..."
                autoFocus
              />
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Quick add:</p>
              <div className="flex gap-2">
                {quickOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setHours(String(option))}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-100"
                  >
                    {option}h
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!hours || parseFloat(hours) <= 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Log Time
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
