import type { LoviaGoal } from '../../lib/loviaGoals'

export interface JourneyStep {
  lessonId: string
  moduleId: string
  purpose: string
}

export interface JourneyPath {
  title: string
  introduction: string
  steps: JourneyStep[]
}

// These lessons exist in the published growth catalog. The screen also checks
// the server before offering a step, so a missing lesson never looks complete.
export const JOURNEY_PATHS: Record<LoviaGoal, JourneyPath> = {
  understand: {
    title: 'Comprenderme mejor',
    introduction: 'Reconoce lo que sientes, observa una situación concreta y elige cómo quieres responder.',
    steps: [
      { lessonId: 'ie-1', moduleId: 'ie', purpose: 'Reconoce una emoción y qué pudo activarla.' },
      { lessonId: 'ie-2', moduleId: 'ie', purpose: 'Escribe una reflexión privada sobre tu día.' },
      { lessonId: 'ie-4', moduleId: 'ie', purpose: 'Explora cómo escuchas y respondes a otra persona.' },
    ],
  },
  care: {
    title: 'Cuidar mi relación',
    introduction: 'Practica conversaciones más claras y prepara una respuesta para los momentos difíciles.',
    steps: [
      { lessonId: 'cnv-1', moduleId: 'cnv', purpose: 'Identifica un patrón de comunicación que quieres cambiar.' },
      { lessonId: 'cnv-3', moduleId: 'cnv', purpose: 'Reescribe una respuesta con más claridad y cuidado.' },
      { lessonId: 'reg-3', moduleId: 'regulation', purpose: 'Prepara un plan breve para regular una emoción intensa.' },
    ],
  },
  meet: {
    title: 'Conocer con intención',
    introduction: 'Aclara cómo te relacionas y practica una conversación antes de conectar con alguien.',
    steps: [
      { lessonId: 'ie-1', moduleId: 'ie', purpose: 'Reconoce qué sientes al iniciar una relación.' },
      { lessonId: 'cnv-1', moduleId: 'cnv', purpose: 'Distingue una observación de un juicio.' },
      { lessonId: 'cnv-3', moduleId: 'cnv', purpose: 'Practica cómo expresar una necesidad sin atacar.' },
    ],
  },
}
