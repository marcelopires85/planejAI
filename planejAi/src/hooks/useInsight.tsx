import { useCallback, useEffect, useRef, useState } from 'react'

import { buildAIPrompt } from '@/data/aiPrompt'
import { useSimulationStorage, type StoredSimulationData } from '@/hooks/useSimulationStorage'
import { AIServiceError, getInsight, type InsightData } from '@/service/aiService'

const isInsightData = (value: unknown): value is InsightData => {
  if (!value || typeof value !== 'object') {
    return false
  }

  const data = value as Partial<InsightData>

  return (
    typeof data.feasibility?.status === 'string' &&
    typeof data.feasibility?.content === 'string' &&
    typeof data.diagnosis?.content === 'string' &&
    Array.isArray(data.suggestions?.items) &&
    Array.isArray(data.extraIncome?.items) &&
    Array.isArray(data.investment?.items) &&
    typeof data.motivation?.content === 'string'
  )
}

export const useInsight = (id: string) => {
  const isRequestPending = useRef(false)
  const { getFormData, updateSimulation } = useSimulationStorage()

  const [insight, setInsight] = useState<InsightData | null>(() => {
    const simulation = getFormData(id)

    if (isInsightData(simulation?.insight)) {
      return simulation.insight
    }

    return null
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Necessário o uso do useCallback pois temos que colocar essa função
  // Como array de dependências do useEffect
  const fetchInsight = useCallback(
    async (simulationId: string) => {
      const simulation = getFormData(simulationId)

      if (!simulation) {
        setError('Simulação não encontrada.')
        return
      }

      isRequestPending.current = true
      setIsLoading(true)
      setError(null)

      try {
        const prompt = buildAIPrompt(simulation)
        const data = await getInsight(prompt)

        if (!isInsightData(data)) {
          throw new Error('Formato de insight inválido')
        }

        setInsight(data)

        updateSimulation(simulationId, {
          ...simulation,
          insight: data,
        } as StoredSimulationData)
      } catch (error) {
        if (error instanceof AIServiceError && error.status === 503) {
          setError('A IA está com alta demanda no momento. Tente novamente em instantes.')
        } else {
          setError('Erro ao gerar o diagnóstico. Tente novamente.')
        }
      } finally {
        isRequestPending.current = false
        setIsLoading(false)
      }
    },
    [getFormData, updateSimulation],
  )

  useEffect(() => {
    // Evita loop infinito de requisições para a API do Gemini
    if (insight || isLoading || error || isRequestPending.current) {
      return
    }

    fetchInsight(id)
  }, [id, insight, isLoading, error, fetchInsight])

  return { insight, isLoading, error, fetchInsight }
}