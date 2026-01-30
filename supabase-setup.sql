-- =====================================================
-- TRAINING TRACKER - SUPABASE SETUP SCRIPT
-- =====================================================
-- Run this script in your Supabase SQL Editor:
-- 1. Go to your Supabase dashboard
-- 2. Click "SQL Editor" in the left sidebar
-- 3. Click "New Query"
-- 4. Paste this entire script and click "Run"
-- =====================================================

-- Create the trainings table
CREATE TABLE IF NOT EXISTS trainings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  provider TEXT NOT NULL,
  url TEXT,
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  progress_percent INTEGER DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  target_date DATE,
  hours_logged DECIMAL(6,2) DEFAULT 0,
  notes TEXT,
  category TEXT CHECK (category IN ('data_engineering', 'ml', 'ai_tools', 'ai_architecture', 'ai_leadership', 'cloud', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating updated_at
DROP TRIGGER IF EXISTS trainings_updated_at ON trainings;
CREATE TRIGGER trainings_updated_at
  BEFORE UPDATE ON trainings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE trainings ENABLE ROW LEVEL SECURITY;

-- Create policy for anonymous access (since we're not using auth)
DROP POLICY IF EXISTS "Allow anonymous access" ON trainings;
CREATE POLICY "Allow anonymous access" ON trainings
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- SEED DATA - Your initial training certifications
-- =====================================================

-- Insert initial training data
INSERT INTO trainings (name, provider, url, status, progress_percent, category, notes) VALUES
(
  'Databricks Certified Data Engineer Associate',
  'Databricks',
  'https://www.databricks.com/learn/certification/data-engineer-associate',
  'not_started',
  0,
  'data_engineering',
  'Focus areas: ELT with Spark SQL and Python, Incremental data processing, Production pipelines, Data governance'
),
(
  'Databricks Certified Machine Learning Associate',
  'Databricks',
  'https://www.databricks.com/learn/certification/machine-learning-associate',
  'not_started',
  0,
  'ml',
  'Focus areas: ML concepts, Spark ML, Feature engineering, Model training and evaluation, MLflow'
),
(
  'Claude Code in Action',
  'Anthropic',
  'https://anthropic.skilljar.com/claude-code-in-action',
  'not_started',
  0,
  'ai_tools',
  'Learn to effectively use Claude Code for software development tasks'
),
(
  'Agentic AI Business Solutions Architect (beta)',
  'Microsoft',
  'https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-business-solutions-architect/',
  'not_started',
  0,
  'ai_architecture',
  'Focus areas: Designing agentic AI solutions, Microsoft Copilot Studio, Power Platform integration'
),
(
  'AI Transformation Leader (beta)',
  'Microsoft',
  'https://learn.microsoft.com/en-us/credentials/certifications/ai-transformation-leader/',
  'completed',
  100,
  'ai_leadership',
  'Completed! Focus areas: AI strategy, organizational transformation, responsible AI practices'
);

-- =====================================================
-- VERIFICATION - Run this to confirm setup worked
-- =====================================================
-- SELECT * FROM trainings;
