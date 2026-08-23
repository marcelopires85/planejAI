import 'react-loading-skeleton/dist/skeleton.css'

import { MessageCircle, SendHorizontal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Skeleton from 'react-loading-skeleton'

import { buildAIQuestionPrompt } from '@/data/aiPrompt'
import {
  type SimulationConversationMessage,
  useSimulationStorage,
} from '@/hooks/useSimulationStorage'
import { useInsight } from '@/hooks/useInsight'
import { AIServiceError, getChatAnswer } from '@/service/aiService'

import { Content } from './Insights/Content'
import { Error } from './Insights/Error'

interface AIInsightCardProps {
  simulationId: string
}

const createMessage = (
  role: 'user' | 'assistant',
  content: string,
): SimulationConversationMessage => ({
  id:
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  role,
  content,
  createdAt: new Date().toISOString(),
})

export function AIInsightsCard({ simulationId }: AIInsightCardProps) {
  const { getFormData, updateSimulation } = useSimulationStorage()
  const { insight, isLoading, error, fetchInsight } = useInsight(simulationId)
  const [question, setQuestion] = useState('')
  const [chatError, setChatError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [conversation, setConversation] = useState<SimulationConversationMessage[]>(
    () => {
      const simulation = getFormData(simulationId)
      return simulation?.conversation ?? []
    },
  )
  const chatContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const simulation = getFormData(simulationId)
    setConversation(simulation?.conversation ?? [])
    setQuestion('')
    setChatError(null)
  }, [getFormData, simulationId])

  useEffect(() => {
    if (!chatContainerRef.current) {
      return
    }

    chatContainerRef.current.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [conversation, isSending])

  const canSend = question.trim().length > 0 && !isSending && !isLoading

  const groupedMessages = useMemo(() => {
    return conversation.map((message) => ({
      ...message,
      title: message.role === 'user' ? 'Você' : 'Resposta da IA',
    }))
  }, [conversation])

  const persistConversation = (messages: SimulationConversationMessage[]) => {
    const simulation = getFormData(simulationId)

    if (!simulation) {
      return
    }

    updateSimulation(simulationId, {
      ...simulation,
      conversation: messages,
    })
  }

  const handleAskQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || !insight) {
      return
    }

    const simulation = getFormData(simulationId)

    if (!simulation) {
      setChatError('Simulação não encontrada para esta conversa.')
      return
    }

    setChatError(null)
    setIsSending(true)
    setQuestion('')

    const userMessage = createMessage('user', trimmedQuestion)
    const updatedConversation = [...conversation, userMessage]
    setConversation(updatedConversation)
    persistConversation(updatedConversation)

    try {
      const prompt = buildAIQuestionPrompt({
        simulation,
        insight,
        history: updatedConversation,
        question: trimmedQuestion,
      })
      const answer = await getChatAnswer(prompt)
      const assistantMessage = createMessage('assistant', answer)
      const finalConversation = [...updatedConversation, assistantMessage]

      setConversation(finalConversation)
      persistConversation(finalConversation)
    } catch (requestError) {
      if (requestError instanceof AIServiceError && requestError.status === 503) {
        setChatError('A IA está com alta demanda no momento. Tente novamente em instantes.')
      } else {
        setChatError('Não foi possível responder agora. Tente novamente.')
      }
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <div className="mb-3 flex items-center gap-1.5">
        <span>✨</span>
        <span className="text-primary text-xs font-semibold tracking-widest uppercase">
          Insight Financeiro Personalizado
        </span>
      </div>

      {isLoading && (
        <div className="flex">
          <Skeleton
            count={10.5}
            baseColor="var(--color-skeleton-base)"
            highlightColor="var(--color-skeleton-highlight)"
            className="mb-3 flex rounded-lg"
            containerClassName="flex-1"
            inline
          />
        </div>
      )}
      {!isLoading && error && (
        <Error
          simulationId={simulationId}
          message={error}
          onRetry={() => {
            fetchInsight(simulationId)
          }}
        />
      )}
      {!isLoading && insight && !error && <Content insight={insight} />}

      {!isLoading && insight && !error && (
        <>
          <div className="bg-border my-5 h-px" />

          <div
            ref={chatContainerRef}
            className="max-h-72 space-y-4 overflow-y-auto pr-1 lg:max-h-80"
          >
            {groupedMessages.map((message) => (
              <div key={message.id} className="space-y-1">
                <p className="text-primary text-sm font-semibold">{message.title}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {message.content}
                </p>
                <div className="bg-border mt-3 h-px" />
              </div>
            ))}

            {isSending && (
              <p className="text-muted-foreground text-sm">IA está digitando...</p>
            )}
          </div>

          {chatError && (
            <p className="mt-3 text-sm text-red-500">{chatError}</p>
          )}

          <form onSubmit={handleAskQuestion} className="mt-5 flex items-center gap-3">
            <div className="border-border bg-background flex flex-1 items-center gap-2 rounded-full border px-3 py-2">
              <MessageCircle size={16} className="text-primary" />
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Faça uma pergunta sobre sua simulação"
                className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Enviar pergunta"
              className="bg-primary text-primary-foreground rounded-xl p-3 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SendHorizontal size={16} />
            </button>
          </form>
        </>
      )}
    </div>
  )
}