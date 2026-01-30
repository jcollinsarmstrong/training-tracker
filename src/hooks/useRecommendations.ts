import { useState, useCallback } from 'react'
import { Training, Recommendation } from '../types'
import { getAIRecommendations, isClaudeConfigured } from '../lib/claude'

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecommendations = useCallback(async (trainings: Training[]) => {
    try {
      setLoading(true)
      setError(null)
      const recs = await getAIRecommendations(trainings)
      setRecommendations(recs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendations')
    } finally {
      setLoading(false)
    }
  }, [])

  const clearRecommendations = useCallback(() => {
    setRecommendations([])
    setError(null)
  }, [])

  return {
    recommendations,
    loading,
    error,
    isAIEnabled: isClaudeConfigured,
    fetchRecommendations,
    clearRecommendations,
  }
}
