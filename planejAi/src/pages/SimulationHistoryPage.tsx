import { ArrowUpRight, BadgeDollarSign, CalendarDays, Target, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { PageHero } from '@/components/shared/PageHero'
import {
  useSimulationStorage,
  type StoredSimulationData,
} from '@/hooks/useSimulationStorage'
import { calcMonthlySavings } from '@/utils/simulation'

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-BR')
}

const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function HistoryItem({
  simulation,
  onDelete,
  onOpen,
}: {
  simulation: StoredSimulationData
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}) {
  const monthlySavings = calcMonthlySavings(simulation)

  return (
    <article className="bg-card border-border grid gap-4 rounded-2xl border px-5 py-4 shadow-[0_10px_24px_-12px_rgba(15,23,41,0.35)] lg:grid-cols-[1.3fr_1fr_0.9fr_1.2fr_auto_auto] lg:items-center lg:gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-muted-primary/25 text-primary flex h-9 w-9 items-center justify-center rounded-xl">
          <Target size={18} />
        </div>
        <div>
          <p className="text-foreground text-base leading-tight font-semibold">
            {simulation.goalName}
          </p>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarDays size={12} />
            {formatDate(simulation.createdAt)}
          </p>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-[11px] font-semibold tracking-widest uppercase">
          Custo da meta
        </p>
        <p className="text-foreground text-xl font-semibold lg:text-2xl">
          {simulation.goalAmount}
        </p>
      </div>

      <div>
        <p className="text-muted-foreground text-[11px] font-semibold tracking-widest uppercase">
          Prazo
        </p>
        <p className="text-foreground text-xl font-semibold lg:text-2xl">
          {simulation.goalDeadline} meses
        </p>
      </div>

      <div>
        <p className="text-muted-foreground text-[11px] font-semibold tracking-widest uppercase">
          Economia mensal
        </p>
        <p className="text-foreground flex items-center gap-1 text-xl font-semibold lg:text-2xl">
          <BadgeDollarSign size={16} className="text-primary" />
          {formatCurrency(monthlySavings)}
        </p>
      </div>

      <button
        type="button"
        aria-label={`Excluir simulação ${simulation.goalName}`}
        className="text-red-500 transition-opacity hover:opacity-70"
        onClick={() => onDelete(simulation.id)}
      >
        <Trash2 size={18} />
      </button>

      <button
        type="button"
        className="border-border text-foreground inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm"
        onClick={() => onOpen(simulation.id)}
      >
        <ArrowUpRight size={14} />
        Ver detalhes
      </button>
    </article>
  )
}

export function SimulationHistoryPage() {
  const navigate = useNavigate()
  const { getAllSimulations, deleteSimulation } = useSimulationStorage()

  const [simulations, setSimulations] = useState<StoredSimulationData[]>(() =>
    getAllSimulations(),
  )

  const hasSimulations = simulations.length > 0

  const summary = useMemo(() => {
    if (!hasSimulations) {
      return 'Você ainda não possui simulações salvas.'
    }

    return 'Acompanhe o histórico de seus planos financeiros.'
  }, [hasSimulations])

  const handleDelete = (id: string) => {
    deleteSimulation(id)
    setSimulations((previous) => previous.filter((item) => item.id !== id))
  }

  const handleOpenDetails = (id: string) => {
    void navigate(`/resultado/${id}`)
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <PageHero title="Histórico de simulações" subtitle={summary} />

      {!hasSimulations && (
        <div className="bg-card border-border rounded-2xl border p-8 text-center">
          <p className="text-muted-foreground mb-4 text-sm">
            Gere sua primeira simulação para acompanhar seus resultados aqui.
          </p>
          <button
            type="button"
            className="bg-primary text-primary-foreground rounded-xl px-4 py-2 text-sm font-semibold"
            onClick={() => void navigate('/')}
          >
            Criar simulação
          </button>
        </div>
      )}

      {hasSimulations && (
        <section className="space-y-4">
          {simulations.map((simulation) => (
            <HistoryItem
              key={simulation.id}
              simulation={simulation}
              onDelete={handleDelete}
              onOpen={handleOpenDetails}
            />
          ))}
        </section>
      )}
    </main>
  )
}
