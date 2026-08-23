import { type SimulationFormData } from '@/data/simulation'
import { useCallback } from 'react'

const LOCAL_STORAGE_KEY = 'simulation-data'

export type ConversationRole = 'user' | 'assistant'

export interface SimulationConversationMessage {
  id: string
  role: ConversationRole
  content: string
  createdAt: string
}

export type StoredSimulationData = SimulationFormData & {
  id: string
  createdAt: string
  insight?: unknown
  conversation?: SimulationConversationMessage[]
}

const createSimulationId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const normalizeCreatedAt = (value: unknown) => {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return value
  }

  return new Date().toISOString()
}

const normalizeConversation = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [] as SimulationConversationMessage[]
  }

  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') {
        return null
      }

      const record = item as Partial<SimulationConversationMessage>

      if (
        (record.role !== 'user' && record.role !== 'assistant') ||
        typeof record.content !== 'string'
      ) {
        return null
      }

      return {
        id:
          typeof record.id === 'string' && record.id
            ? record.id
            : `legacy-message-${index}`,
        role: record.role,
        content: record.content,
        createdAt: normalizeCreatedAt(record.createdAt),
      }
    })
    .filter((item): item is SimulationConversationMessage => item !== null)
}

export const useSimulationStorage = () => {
  const getSavedData = useCallback((): StoredSimulationData[] => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY)

    if (!storage) {
      return []
    }

    try {
      const parsedData = JSON.parse(storage) as
        | StoredSimulationData[]
        | StoredSimulationData
        | SimulationFormData[]
        | SimulationFormData

      const normalizedData = Array.isArray(parsedData) ? parsedData : [parsedData]

      return normalizedData.map((item, index) => ({
        ...item,
        id:
          'id' in item && typeof item.id === 'string' && item.id
            ? item.id
            : `legacy-${index}`,
        createdAt: normalizeCreatedAt(
          'createdAt' in item ? item.createdAt : undefined,
        ),
        conversation: normalizeConversation(
          'conversation' in item ? item.conversation : undefined,
        ),
      }))
    } catch {
      return []
    }
  }, [])

  const saveFormData = useCallback((formData: SimulationFormData) => {
    const savedData = getSavedData()
    const id = createSimulationId()

    const newFormData: StoredSimulationData = {
      ...formData,
      id,
      createdAt: new Date().toISOString(),
      conversation: [],
    }

    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify([...savedData, newFormData]),
    )

    return id
  }, [getSavedData])

  const getFormData = useCallback((id: string) => {
    const savedData = getSavedData()

    return savedData.find((item) => item.id === id) ?? null
  }, [getSavedData])

  const updateSimulation = useCallback((id: string, updatedSimulation: StoredSimulationData) => {
    const savedData = getSavedData()
    const nextData = savedData.map((item) =>
      item.id === id ? { ...updatedSimulation, id } : item,
    )

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextData))
  }, [getSavedData])

  const getAllSimulations = useCallback(() => {
    return getSavedData().sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
    )
  }, [getSavedData])

  const deleteSimulation = useCallback((id: string) => {
    const savedData = getSavedData()
    const nextData = savedData.filter((item) => item.id !== id)

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextData))
  }, [getSavedData])

  return {
    saveFormData,
    getFormData,
    updateSimulation,
    getAllSimulations,
    deleteSimulation,
  }
}