import { useState } from 'react'
import { Training, TrainingFormData } from '../types'
import { useTrainings } from '../hooks/useTrainings'
import { useRecommendations } from '../hooks/useRecommendations'
import { StatsOverview } from './StatsOverview'
import { TrainingCard } from './TrainingCard'
import { TrainingForm } from './TrainingForm'
import { TimeLogger } from './TimeLogger'
import { AIRecommendations } from './AIRecommendations'

type FilterOption = 'all' | 'not_started' | 'in_progress' | 'completed'

export function Dashboard() {
  const {
    trainings,
    loading,
    error,
    stats,
    isConfigured,
    addTraining,
    updateTraining,
    deleteTraining,
    updateProgress,
    markComplete,
    logTime,
  } = useTrainings()

  const {
    recommendations,
    loading: recsLoading,
    error: recsError,
    isAIEnabled,
    fetchRecommendations,
  } = useRecommendations()

  const [showForm, setShowForm] = useState(false)
  const [editingTraining, setEditingTraining] = useState<Training | null>(null)
  const [loggingTimeFor, setLoggingTimeFor] = useState<Training | null>(null)
  const [filter, setFilter] = useState<FilterOption>('all')
  const [formError, setFormError] = useState<string | null>(null)

  const handleAddTraining = async (data: TrainingFormData) => {
    try {
      setFormError(null)
      await addTraining(data)
      setShowForm(false)
      setEditingTraining(null)
    } catch (err) {
      console.error('Failed to add training:', err)
      const message = err instanceof Error ? err.message : 'Failed to add training'
      setFormError(message)
      alert(`Error: ${message}`)
    }
  }

  const handleEditTraining = async (data: TrainingFormData) => {
    if (!editingTraining) return
    try {
      await updateTraining(editingTraining.id, data)
      setEditingTraining(null)
    } catch (err) {
      console.error('Failed to update training:', err)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this training?')) {
      try {
        await deleteTraining(id)
      } catch (err) {
        console.error('Failed to delete training:', err)
      }
    }
  }

  const handleLogTime = async (hours: number) => {
    if (!loggingTimeFor) return
    try {
      await logTime(loggingTimeFor.id, hours)
    } catch (err) {
      console.error('Failed to log time:', err)
    }
  }

  const filteredTrainings = trainings.filter((t) => {
    if (filter === 'all') return true
    return t.status === filter
  })

  const filterOptions: { value: FilterOption; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'not_started', label: 'Not Started' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="mt-4 text-gray-600">Loading trainings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Training Tracker</h1>
              <p className="text-sm text-gray-600 mt-1">
                Track your professional certifications and learning progress
              </p>
            </div>
            {!isConfigured && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2 text-sm text-yellow-800">
                Demo mode - Configure Supabase to persist data
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Stats Overview */}
        <StatsOverview stats={stats} />

        {/* AI Recommendations */}
        <AIRecommendations
          recommendations={recommendations}
          loading={recsLoading}
          error={recsError}
          isAIEnabled={isAIEnabled}
          onGetRecommendations={() => fetchRecommendations(trainings)}
          onAddTraining={handleAddTraining}
        />

        {/* Filter and Actions Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {option.label}
                {option.value !== 'all' && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-opacity-20 bg-current">
                    {option.value === 'not_started'
                      ? stats.notStarted
                      : option.value === 'in_progress'
                      ? stats.inProgress
                      : stats.completed}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Training
          </button>
        </div>

        {/* Training Cards Grid */}
        {filteredTrainings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No trainings found</h3>
            <p className="mt-2 text-gray-600">
              {filter === 'all'
                ? 'Get started by adding your first training or certification.'
                : `No trainings with status "${filter.replace('_', ' ')}".`}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Your First Training
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrainings.map((training) => (
              <TrainingCard
                key={training.id}
                training={training}
                onEdit={setEditingTraining}
                onLogTime={setLoggingTimeFor}
                onUpdateProgress={updateProgress}
                onMarkComplete={markComplete}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <TrainingForm
          onSubmit={handleAddTraining}
          onClose={() => setShowForm(false)}
        />
      )}

      {editingTraining && (
        <TrainingForm
          training={editingTraining}
          onSubmit={handleEditTraining}
          onClose={() => setEditingTraining(null)}
        />
      )}

      {loggingTimeFor && (
        <TimeLogger
          training={loggingTimeFor}
          onLogTime={handleLogTime}
          onClose={() => setLoggingTimeFor(null)}
        />
      )}
    </div>
  )
}
