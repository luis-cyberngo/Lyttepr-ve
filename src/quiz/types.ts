export type Level = 'A2' | 'B1'

export type Screen = 'start' | 'quiz' | 'results'

/** Phase within a single question */
export type TTSPhase = 'playing1' | 'playing2' | 'done'

export interface Question {
  id: number
  topic: string
  spørsmål: string
  lyttetekst: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
}

export interface Answer {
  questionId: number
  selectedIndex: number | null // null = ikke svart (timeout)
}

export type QuizStatus = 'idle' | 'running' | 'finished'

export interface QuizState {
  screen: Screen
  level: Level
  questions: Question[]
  currentIndex: number
  selectedOption: number | null
  answers: Answer[]
  ttsPhase: TTSPhase | null
  seed: number
  noNorwegianVoice: boolean
}

export type QuizAction =
  | { type: 'SET_LEVEL'; level: Level }
  | { type: 'START_QUIZ'; questions: Question[]; seed: number }
  | { type: 'SET_TTS_PHASE'; phase: TTSPhase | null }
  | { type: 'SELECT_OPTION'; index: number }
  | { type: 'NEXT_QUESTION' }
  | { type: 'TIMEOUT' }
  | { type: 'SET_NO_NORWEGIAN_VOICE'; value: boolean }
  | { type: 'RESTART'; questions: Question[]; seed: number }
  | { type: 'CHANGE_LEVEL' }
