import { type SimulationFormData } from '@/data/simulation'

const LOCAL_STORAGE_KEY = 'simulation-data'

export type StoredSimulationData = SimulationFormData & {
  id: string
  insight?: unknown
}

const createSimulationId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export const useSimulationStorage = () => {
  const getSavedData = (): StoredSimulationData[] => {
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
      }))
    } catch {
      return []
    }
  }

  const saveFormData = (formData: SimulationFormData) => {
    const savedData = getSavedData()
    const id = createSimulationId()

    const newFormData: StoredSimulationData = {
      ...formData,
      id,
    }

    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify([...savedData, newFormData]),
    )

    return id
  }

  const getFormData = (id: string) => {
    const savedData = getSavedData()

    return savedData.find((item) => item.id === id) ?? null
  }

  const updateSimulation = (id: string, updatedSimulation: StoredSimulationData) => {
    const savedData = getSavedData()
    const nextData = savedData.map((item) =>
      item.id === id ? { ...updatedSimulation, id } : item,
    )

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextData))
  }

  return { saveFormData, getFormData, updateSimulation }
}