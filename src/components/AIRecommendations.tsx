import { useState } from 'react'
import { Recommendation, TrainingFormData } from '../types'

interface AIRecommendationsProps {
  recommendations: Recommendation[]
  loading: boolean
  error: string | null
  isAIEnabled: boolean
  onGetRecommendations: () => void
  onAddTraining: (data: TrainingFormData) => void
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

export function AIRecommendations({
  recommendations,
  loading,
  error,
  isAIEnabled,
  onGetRecommendations,
  onAddTraining,
}: AIRecommendationsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleAddRecommendation = (rec: Recommendation) => {
    const formData: TrainingFormData = {
      name: rec.name,
      provider: rec.provider,
      url: rec.url,
      status: 'not_started',
      progress_percent: 0,
      target_date: '',
      category: rec.category,
      notes: rec.description + '\n\nReason for recommendation: ' + rec.reasoning,
    }
    onAddTraining(formData)
  }

  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex justify-between items-center hover:bg-purple-100/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">✨</span>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">AI Recommendations</h3>
            <p className="text-sm text-gray-600">
              {isAIEnabled
                ? 'Get personalized training suggestions powered by Claude'
                : 'Get curated training suggestions based on your interests'}
            </p>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-6 pb-6">
          {/* Action Button */}
          {recommendations.length === 0 && !loading && !error && (
            <button
              onClick={onGetRecommendations}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              {isAIEnabled ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Get AI Recommendations
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Get Curated Suggestions
                </>
              )}
            </button>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
              <span className="ml-3 text-gray-600">
                {isAIEnabled ? 'Claude is analyzing your learning path...' : 'Loading suggestions...'}
              </span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              <p className="font-medium">Failed to get recommendations</p>
              <p className="text-sm mt-1">{error}</p>
              <button
                onClick={onGetRecommendations}
                className="mt-2 text-sm underline hover:no-underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Recommendations List */}
          {recommendations.length > 0 && (
            <div className="space-y-4 mt-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  {isAIEnabled ? 'Personalized recommendations for you:' : 'Suggested based on your focus areas:'}
                </p>
                <button
                  onClick={onGetRecommendations}
                  className="text-sm text-purple-600 hover:text-purple-800"
                >
                  Refresh
                </button>
              </div>

              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900">{rec.name}</h4>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                          {rec.provider}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">
                          {categoryLabels[rec.category] || rec.category}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{rec.description}</p>
                      <p className="text-sm text-purple-700 mt-2 italic">
                        💡 {rec.reasoning}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleAddRecommendation(rec)}
                        className="px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        Add
                      </button>
                      {rec.url && (
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 text-center"
                        >
                          View
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* API Key Note */}
          {!isAIEnabled && (
            <p className="text-xs text-gray-500 mt-4 text-center">
              Add VITE_ANTHROPIC_API_KEY to your .env file to enable AI-powered personalized recommendations
            </p>
          )}
        </div>
      )}
    </div>
  )
}
