export type LoviaGoal = 'meet' | 'understand' | 'care'

export interface GoalOption {
  id: LoviaGoal
  icon: string
  title: string
  description: string
  firstStep: string
  route: string
  reflection: string
}

export const LOVIA_GOALS: GoalOption[] = [
  {
    id: 'understand',
    icon: '🪞',
    title: 'Quiero comprenderme mejor',
    description: 'Explora tus valores, emociones y formas de relacionarte a tu ritmo.',
    firstStep: 'Empezar mi camino',
    route: '/journey',
    reflection: '¿Qué necesitas sentir para estar a gusto en una relación?',
  },
  {
    id: 'care',
    icon: '🌱',
    title: 'Quiero cuidar mi relación',
    description: 'Encuentra ideas para conversar, escuchar y expresar tus límites.',
    firstStep: 'Empezar mi camino',
    route: '/journey',
    reflection: '¿Qué conversación te gustaría tener con más calma?',
  },
  {
    id: 'meet',
    icon: '💞',
    title: 'Quiero conocer personas',
    description: 'Aclara cómo quieres relacionarte antes de iniciar una conversación.',
    firstStep: 'Conocer con intención',
    route: '/journey',
    reflection: '¿Qué te gustaría conocer de alguien antes de decidir si quieres conversar?',
  },
]

export function readLoviaGoal(metadata: unknown): LoviaGoal | null {
  if (!metadata || typeof metadata !== 'object') return null
  const value = (metadata as Record<string, unknown>).lovia_goal
  return value === 'meet' || value === 'understand' || value === 'care' ? value : null
}
