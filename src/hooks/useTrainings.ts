import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { Training, TrainingFormData, StatsData } from '../types'

// Demo data for when Supabase is not configured
const demoData: Training[] = [
  {
    id: '1',
    name: 'Databricks Certified Data Engineer Associate',
    provider: 'Databricks',
    url: 'https://www.databricks.com/learn/certification/data-engineer-associate',
    status: 'not_started',
    progress_percent: 0,
    target_date: null,
    hours_logged: 0,
    notes: 'Focus areas: ELT with Spark SQL and Python, Incremental data processing, Production pipelines, Data governance',
    category: 'data_engineering',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Databricks Certified Machine Learning Associate',
    provider: 'Databricks',
    url: 'https://www.databricks.com/learn/certification/machine-learning-associate',
    status: 'not_started',
    progress_percent: 0,
    target_date: null,
    hours_logged: 0,
    notes: 'Focus areas: ML concepts, Spark ML, Feature engineering, Model training and evaluation, MLflow',
    category: 'ml',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Claude Code in Action',
    provider: 'Anthropic',
    url: 'https://anthropic.skilljar.com/claude-code-in-action',
    status: 'not_started',
    progress_percent: 0,
    target_date: null,
    hours_logged: 0,
    notes: 'Learn to effectively use Claude Code for software development tasks',
    category: 'ai_tools',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Agentic AI Business Solutions Architect (beta)',
    provider: 'Microsoft',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-business-solutions-architect/',
    status: 'not_started',
    progress_percent: 0,
    target_date: null,
    hours_logged: 0,
    notes: 'Focus areas: Designing agentic AI solutions, Microsoft Copilot Studio, Power Platform integration',
    category: 'ai_architecture',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'AI Transformation Leader (beta)',
    provider: 'Microsoft',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/ai-transformation-leader/',
    status: 'completed',
    progress_percent: 100,
    target_date: null,
    hours_logged: 8,
    notes: 'Completed! Focus areas: AI strategy, organizational transformation, responsible AI practices',
    category: 'ai_leadership',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function useTrainings() {
  const [trainings, setTrainings] = useState<Training[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTrainings = useCallback(async () => {
    if (!isSupabaseConfigured) {
      console.log('Supabase not configured, using demo data')
      setTrainings(demoData)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      console.log('Fetching trainings from Supabase...')

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout - check your Supabase connection')), 10000)
      )

      const fetchPromise = supabase
        .from('trainings')
        .select('*')
        .order('created_at', { ascending: true })

      const { data, error: fetchError } = await Promise.race([fetchPromise, timeoutPromise]) as Awaited<typeof fetchPromise>

      if (fetchError) throw fetchError
      console.log('Fetched trainings:', data)
      setTrainings(data || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching trainings:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch trainings')
      // Fall back to demo data on error
      setTrainings(demoData)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTrainings()
  }, [fetchTrainings])

  const addTraining = async (formData: TrainingFormData) => {
    console.log('Adding training:', formData)

    if (!isSupabaseConfigured) {
      const newTraining: Training = {
        id: String(Date.now()),
        ...formData,
        hours_logged: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setTrainings((prev) => [...prev, newTraining])
      return newTraining
    }

    // Only send fields that exist in the database
    const dbData = {
      name: formData.name,
      provider: formData.provider,
      url: formData.url || null,
      status: formData.status,
      progress_percent: formData.progress_percent,
      target_date: formData.target_date || null,
      category: formData.category,
      notes: formData.notes || null,
    }

    console.log('Inserting to Supabase:', dbData)
    const { data, error: insertError } = await supabase
      .from('trainings')
      .insert([dbData])
      .select()
      .single()

    if (insertError) {
      console.error('Supabase insert error:', insertError)
      throw insertError
    }

    console.log('Successfully added:', data)
    setTrainings((prev) => [...prev, data])
    return data
  }

  const updateTraining = async (id: string, updates: Partial<Training>) => {
    console.log('Updating training:', id, updates)

    if (!isSupabaseConfigured) {
      console.log('Supabase not configured, updating locally only')
      setTrainings((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
        )
      )
      return
    }

    console.log('Sending update to Supabase...')
    const { data: updatedData, error: updateError, count } = await supabase
      .from('trainings')
      .update(updates)
      .eq('id', id)
      .select()

    console.log('Supabase response:', { updatedData, updateError, count })

    if (updateError) {
      console.error('Supabase update error:', updateError)
      throw updateError
    }

    if (!updatedData || updatedData.length === 0) {
      console.warn('No rows were updated - ID may not exist in database')
    }

    console.log('Successfully updated in Supabase:', updatedData)
    setTrainings((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    )
  }

  const deleteTraining = async (id: string) => {
    if (!isSupabaseConfigured) {
      setTrainings((prev) => prev.filter((t) => t.id !== id))
      return
    }

    const { error: deleteError } = await supabase
      .from('trainings')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError
    setTrainings((prev) => prev.filter((t) => t.id !== id))
  }

  const updateProgress = async (id: string, progress: number) => {
    const status = progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'not_started'
    await updateTraining(id, { progress_percent: progress, status })
  }

  const markComplete = async (id: string) => {
    await updateTraining(id, { progress_percent: 100, status: 'completed' })
  }

  const logTime = async (id: string, hours: number) => {
    const training = trainings.find((t) => t.id === id)
    if (!training) return
    const newTotal = training.hours_logged + hours
    await updateTraining(id, { hours_logged: newTotal })
  }

  const stats: StatsData = {
    total: trainings.length,
    completed: trainings.filter((t) => t.status === 'completed').length,
    inProgress: trainings.filter((t) => t.status === 'in_progress').length,
    notStarted: trainings.filter((t) => t.status === 'not_started').length,
    totalHours: trainings.reduce((sum, t) => sum + t.hours_logged, 0),
  }

  return {
    trainings,
    loading,
    error,
    stats,
    isConfigured: isSupabaseConfigured,
    fetchTrainings,
    addTraining,
    updateTraining,
    deleteTraining,
    updateProgress,
    markComplete,
    logTime,
  }
}
