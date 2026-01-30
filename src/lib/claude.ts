import Anthropic from '@anthropic-ai/sdk'
import { Training, Recommendation } from '../types'

const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

export const isClaudeConfigured = Boolean(apiKey)

// Pre-built recommendations based on categories
export const prebuiltRecommendations: Record<string, Recommendation[]> = {
  data_engineering: [
    {
      name: 'Apache Spark Certification',
      provider: 'Databricks',
      url: 'https://www.databricks.com/learn/certification',
      description: 'Deep dive into Spark internals and performance optimization',
      category: 'data_engineering',
      reasoning: 'Complements your Data Engineer Associate certification with advanced Spark knowledge',
    },
    {
      name: 'Apache Kafka Certification',
      provider: 'Confluent',
      url: 'https://www.confluent.io/certification/',
      description: 'Master real-time data streaming with Kafka',
      category: 'data_engineering',
      reasoning: 'Essential for building production data pipelines',
    },
    {
      name: 'dbt Analytics Engineering',
      provider: 'dbt Labs',
      url: 'https://www.getdbt.com/certifications/',
      description: 'Transform data with modern analytics engineering practices',
      category: 'data_engineering',
      reasoning: 'Industry standard for data transformation',
    },
  ],
  ml: [
    {
      name: 'TensorFlow Developer Certificate',
      provider: 'Google',
      url: 'https://www.tensorflow.org/certificate',
      description: 'Build and train neural networks with TensorFlow',
      category: 'ml',
      reasoning: 'Expand your ML toolkit beyond Spark ML',
    },
    {
      name: 'AWS Machine Learning Specialty',
      provider: 'Amazon',
      url: 'https://aws.amazon.com/certification/certified-machine-learning-specialty/',
      description: 'Design and implement ML solutions on AWS',
      category: 'ml',
      reasoning: 'Cloud ML deployment expertise for production systems',
    },
    {
      name: 'MLOps Engineering on GCP',
      provider: 'Google',
      url: 'https://cloud.google.com/certification/machine-learning-engineer',
      description: 'Operationalize ML models at scale',
      category: 'ml',
      reasoning: 'Critical for production ML workflows',
    },
  ],
  ai_architecture: [
    {
      name: 'Azure AI Engineer Associate',
      provider: 'Microsoft',
      url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/',
      description: 'Design and implement Azure AI solutions',
      category: 'ai_architecture',
      reasoning: 'Complements your Agentic AI certification with technical depth',
    },
    {
      name: 'Google Cloud Professional ML Engineer',
      provider: 'Google',
      url: 'https://cloud.google.com/certification/machine-learning-engineer',
      description: 'Design ML systems on Google Cloud',
      category: 'ai_architecture',
      reasoning: 'Multi-cloud AI architecture expertise',
    },
  ],
  ai_tools: [
    {
      name: 'GitHub Copilot Certification',
      provider: 'GitHub',
      url: 'https://resources.github.com/learn/certifications/',
      description: 'Master AI-assisted development workflows',
      category: 'ai_tools',
      reasoning: 'Complement Claude Code with other AI coding tools',
    },
    {
      name: 'Prompt Engineering for Developers',
      provider: 'DeepLearning.AI',
      url: 'https://www.deeplearning.ai/short-courses/',
      description: 'Advanced prompt engineering techniques',
      category: 'ai_tools',
      reasoning: 'Maximize effectiveness with AI tools',
    },
  ],
  ai_leadership: [
    {
      name: 'Responsible AI Certification',
      provider: 'Google',
      url: 'https://cloud.google.com/responsible-ai',
      description: 'Ethical AI implementation and governance',
      category: 'ai_leadership',
      reasoning: 'Deepens your AI transformation leadership with ethics focus',
    },
  ],
}

export async function getAIRecommendations(trainings: Training[]): Promise<Recommendation[]> {
  if (!isClaudeConfigured) {
    return getPrebuiltRecommendations(trainings)
  }

  try {
    const client = new Anthropic({
      apiKey,
      dangerouslyAllowBrowser: true,
    })

    const completedCerts = trainings
      .filter((t) => t.status === 'completed')
      .map((t) => `${t.name} (${t.provider})`)
      .join(', ')

    const currentCerts = trainings
      .filter((t) => t.status !== 'completed')
      .map((t) => `${t.name} (${t.provider})`)
      .join(', ')

    const categories = [...new Set(trainings.map((t) => t.category).filter(Boolean))]

    const prompt = `You are a professional development advisor. Based on the following certifications, recommend 3-5 additional certifications or training programs that would complement this learning path.

Completed certifications: ${completedCerts || 'None yet'}
Currently pursuing: ${currentCerts || 'None'}
Focus areas: ${categories.join(', ') || 'General'}

Provide recommendations in JSON format as an array of objects with these fields:
- name: certification/course name
- provider: organization offering it
- url: official URL (use real URLs)
- description: brief description (1-2 sentences)
- category: one of (data_engineering, ml, ai_tools, ai_architecture, ai_leadership, cloud, other)
- reasoning: why this is recommended based on current certifications

Return ONLY valid JSON array, no other text.`

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = response.content[0]
    if (content.type === 'text') {
      const recommendations = JSON.parse(content.text)
      return recommendations as Recommendation[]
    }

    return getPrebuiltRecommendations(trainings)
  } catch (error) {
    console.error('Error getting AI recommendations:', error)
    return getPrebuiltRecommendations(trainings)
  }
}

function getPrebuiltRecommendations(trainings: Training[]): Recommendation[] {
  const categories = trainings.map((t) => t.category).filter(Boolean) as string[]
  const existingNames = new Set(trainings.map((t) => t.name.toLowerCase()))

  const recommendations: Recommendation[] = []

  // Get recommendations for each category the user is working on
  for (const category of categories) {
    const categoryRecs = prebuiltRecommendations[category] || []
    for (const rec of categoryRecs) {
      if (!existingNames.has(rec.name.toLowerCase()) && recommendations.length < 5) {
        recommendations.push(rec)
      }
    }
  }

  // Fill with general recommendations if needed
  if (recommendations.length < 3) {
    const allRecs = Object.values(prebuiltRecommendations).flat()
    for (const rec of allRecs) {
      if (!existingNames.has(rec.name.toLowerCase()) && !recommendations.includes(rec)) {
        recommendations.push(rec)
        if (recommendations.length >= 5) break
      }
    }
  }

  return recommendations.slice(0, 5)
}
