import { type SimulationFormData } from '@/data/simulation'

const LOCAL_STORAGE_KEY = 'simulation-data'

export const useSimulationStorage = () => {
  const getSavedData = (): SimulationFormData[] => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY)

    if (!storage) {
      return []
    }

    try {
      const parsedData = JSON.parse(storage) as SimulationFormData[] | SimulationFormData

      if (Array.isArray(parsedData)) {
        return parsedData
      }

      return [parsedData]
    } catch {
      return []
    }
  }

  const saveFormData = (formData: SimulationFormData) => {
    const savedData = getSavedData()

    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify([...savedData, formData]),
    )
}

    return { saveFormData }
  }