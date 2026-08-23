import { useState } from "react"
import { FormStep } from "./FormStep"
import { StepProgress } from "./Progress"
import { simulationFormSteps, type SimulationFormData } from "@/data/simulation"
import { useSimulationStorage } from "@/hooks/useSimulationStorage"
import { useNavigate } from "react-router-dom"

export const SimulationForm = () => {

    const { saveFormData } = useSimulationStorage()
  const navigate = useNavigate()
    const [currentStepIndex, setCurrentStepIndex] = useState(0)
    const [formData, setFormData] = useState<SimulationFormData>(
        {} as SimulationFormData)
    const totalSteps = simulationFormSteps.length
    const currentStep = simulationFormSteps[currentStepIndex]

    const handleNextStep = (value: string) => {
        const updatedFormData = {...formData, [currentStep.id]: value}
        setFormData(updatedFormData)
        if (currentStepIndex + 1 > totalSteps -1 ) {
        const simulationId = saveFormData(updatedFormData)
        void navigate(`/resultado/${simulationId}`)
            return
        }

      setCurrentStepIndex((prev) => prev + 1)
    }

    const handlePreviousStep = () => {
    if (currentStepIndex === 0) {
      return
    }

    setCurrentStepIndex((prev) => prev - 1)
  }


    return (
            <>
            <StepProgress currentStep={1} totalSteps={6} />
            <FormStep key={currentStep.id} {...currentStep} onBack={handlePreviousStep} OnNext={handleNextStep} hideBackButton={currentStepIndex === 0}
             />
        
        </>
    )
}